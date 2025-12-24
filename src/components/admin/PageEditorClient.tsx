"use client";
import React, { useEffect, useState } from 'react';
import { useToast } from '@/components/ui/Toast';
import { useRouter } from 'next/navigation';
import SectionRenderer from '@/components/SectionRenderer';

type Page = { id: string; name: string; slug: string; status: 'draft' | 'published'; design?: any };
type Section = { id: string; pageId: string; type: string; order: number; props: any };
type Template = { id: string; name: string; type: string; props: any; cssHref?: string; thumbnail?: string };

function fetchJson(url: string, opts: RequestInit = {}) {
  // ensure JSON content-type when sending a body
  const headers = { ...(opts.headers || {}) } as Record<string, string>;
  if (opts.body && !('Content-Type' in headers)) headers['Content-Type'] = 'application/json';
  return fetch(url, { credentials: 'same-origin', ...opts, headers }).then(async (r) => {
    const json = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(json?.error || r.statusText || 'Request failed');
    return json;
  });
}

export default function PageEditorClient({ id }: { id: string }) {
  const router = useRouter();
  const [page, setPage] = useState<Page | null>(null);
  const [sections, setSections] = useState<Section[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [importOpen, setImportOpen] = useState(false);
  const [pageSettingsOpen, setPageSettingsOpen] = useState(false);
  const [local, setLocal] = useState<any>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [leftTab, setLeftTab] = useState<'content' | 'style' | 'advanced'>('content');
  const [pageDesign, setPageDesign] = useState<any>(null);
  const [previewMode, setPreviewMode] = useState<boolean>(false);
  const [changedSections, setChangedSections] = useState<Record<string, any>>({});
  const toast = useToast();
  const [publishing, setPublishing] = useState(false);
  const [savingSectionId, setSavingSectionId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  // (no-op) keep color values as-is — inspector will expect hex values

  async function uploadImageFile(file: File) {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('type', 'profile');
      const res = await fetch('/api/admin/upload-image', { method: 'POST', body: fd });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || res.statusText || 'Upload failed');
      return json.url;
    } finally {
      setUploading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function load() {
    try {
      const data = await fetchJson(`/api/admin/pages/${id}`);
      setPage(data.page);
      setSections(data.sections || []);
      setPageDesign(data.page?.design || {});
    } catch (err: any) {
      toast.showToast('Failed to load page: ' + (err?.message || String(err)), 'error');
    }
  }

  useEffect(() => {
    setPageDesign(page?.design || {});
  }, [page]);

  // Ensure common Google fonts are available in the editor (inject link tags)
  useEffect(() => {
    const fonts = ['Roboto'];
    const inserted: HTMLLinkElement[] = [];
    fonts.forEach((f) => {
      if (f === 'Roboto') {
        const href = 'https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700&display=swap';
        if (!document.querySelector(`link[href="${href}"]`)) {
          const l = document.createElement('link');
          l.rel = 'stylesheet';
          l.href = href;
          document.head.appendChild(l);
          inserted.push(l);
        }
      }
    });
    return () => inserted.forEach((l) => l.remove());
  }, []);

  async function togglePublish() {
    if (!page) return;
    const newStatus = page.status === 'published' ? 'draft' : 'published';
    setPublishing(true);
    try {
      const res = await fetchJson(`/api/admin/pages/${id}`, { method: 'PATCH', body: JSON.stringify({ status: newStatus }) });
      setPage(res.page);
      toast.showToast(newStatus === 'published' ? 'Page published' : 'Page unpublished', 'success');
    } catch (err: any) {
      toast.showToast('Failed to update status: ' + (err?.message || String(err)), 'error');
    } finally {
      setPublishing(false);
    }
  }

  function defaultPropsFor(type: string) {
    switch (type) {
      case 'heading':
        return { text: 'Heading', align: 'left' };
      case 'paragraph':
        return { text: 'Paragraph body text' };
      case 'image':
        return { src: '/images/brand/placeholder.png', alt: '', align: 'center' };
      case 'twoColumn':
        return { left: 'Left content', right: 'Right content' };
      case 'spacer':
        return { height: 48 };
      case 'hero':
        return {
          badge: '',
          title: 'Hero title',
          subtitle: 'Hero subtitle',
          primaryCtaText: 'Get started',
          primaryCtaHref: '#',
          secondaryCtaText: '',
          secondaryCtaHref: '',
          imageSrc: '/images/brand/placeholder.png',
          showText: true,
          showImage: true,
          stats: [{ value: '73+', label: 'Legacy site pages' }, { value: '4', label: 'Certification tracks' }, { value: '100%', label: 'Mobile-first redesign' }],
          // primary button style defaults
          primaryBtnBg: 'var(--main-color)',
          primaryBtnColor: '#ffffff',
          primaryBtnPaddingTop: 10,
          primaryBtnPaddingRight: 20,
          primaryBtnPaddingBottom: 10,
          primaryBtnPaddingLeft: 20,
          primaryBtnBorderWidth: 0,
          primaryBtnBorderColor: '#0b72b8',
          primaryBtnBorderRadius: 8,
          // secondary button style defaults
          secondaryBtnBg: 'transparent',
          secondaryBtnColor: 'var(--dark)',
          secondaryBtnPaddingTop: 10,
          secondaryBtnPaddingRight: 18,
          secondaryBtnPaddingBottom: 10,
          secondaryBtnPaddingLeft: 18,
          secondaryBtnBorderWidth: 1,
          secondaryBtnBorderColor: 'var(--border)',
          secondaryBtnBorderRadius: 8,
        };
      case 'testimonialsMarquee':
        return { items: [{ quote: 'Great experience', name: 'A User', role: 'Student', stars: 5 }] };
      case 'button':
        return { text: 'Click me', href: '#', style: 'primary' };
      case 'container':
        return { columns: 1, rows: 1, children: [] };
      default:
        return {};
    }
  }

  async function addSection(type: string, propsOverride: any = null) {
    try {
      const props = propsOverride ?? defaultPropsFor(type);
      const res = await fetchJson(`/api/admin/pages/${id}/sections`, { method: 'POST', body: JSON.stringify({ type, props }) });
      const s: Section = res.section;
      setSections((prev) => [...prev, s].sort((a, b) => a.order - b.order));
      setSelectedId(s.id);
      toast.showToast('Section added', 'success');
    } catch (err: any) {
      toast.showToast('Failed to add section: ' + (err?.message || String(err)), 'error');
    }
  }

  async function addContainer(columns: number = 1) {
    try {
      const props = { columns, children: [] };
      const res = await fetchJson(`/api/admin/pages/${id}/sections`, { method: 'POST', body: JSON.stringify({ type: 'container', props }) });
      const s: Section = res.section;
      setSections((prev) => [...prev, s].sort((a, b) => a.order - b.order));
      setSelectedId(s.id);
      toast.showToast('Container added', 'success');
    } catch (err: any) {
      toast.showToast('Failed to add container: ' + (err?.message || String(err)), 'error');
    }
  }

  async function addChildToContainer(containerId: string, type: string) {
    const { section: container, parent } = findSectionAndParent(sections, containerId);
    if (!container) return;
    const child = { id: generateId(), type, props: defaultPropsFor(type) };
    const newChildren = [...(container.props?.children || []), child];
    const newProps = { ...(container.props || {}), children: newChildren };

    // helper to replace a node in tree recursively
    function replaceNode(list: any[], id: string, newNode: any): any[] {
      return list.map((n) => {
        if (n.id === id) return newNode;
        if (n.props?.children) return { ...n, props: { ...(n.props || {}), children: replaceNode(n.props.children, id, newNode) } };
        return n;
      });
    }

    // apply locally
    if (parent) {
      // replace container inside its parent
      const updatedContainer = { ...container, props: newProps };
      const updatedParent = { ...parent, props: { ...(parent.props || {}), children: (parent.props?.children || []).map((c: any) => (c.id === container.id ? updatedContainer : c)) } };
      // replace updatedParent in sections tree
      setSections((prev) => replaceNode(prev, updatedParent.id, updatedParent));
      setChangedSections((prev) => ({ ...(prev || {}), [updatedParent.id]: updatedParent.props }));
    } else {
      // top-level container
      const updatedContainer = { ...container, props: newProps };
      setSections((prev) => prev.map((s) => (s.id === updatedContainer.id ? updatedContainer : s)));
      setChangedSections((prev) => ({ ...(prev || {}), [updatedContainer.id]: updatedContainer.props }));
    }

    setSelectedId(child.id);

    // if not preview mode, persist immediately
    if (!previewMode) {
      try {
        if (parent) {
          // persist the updated parent (replace the container node inside parent's children)
          const updatedContainer = { ...container, props: newProps };
          const updatedParent = { ...parent, props: { ...(parent.props || {}), children: (parent.props?.children || []).map((c: any) => (c.id === container.id ? updatedContainer : c)) } };
          await fetchJson(`/api/admin/sections/${parent.id}`, { method: 'PATCH', body: JSON.stringify({ props: updatedParent.props }) });
          const data = await fetchJson(`/api/admin/pages/${id}`);
          setSections(data.sections || []);
        } else {
          await fetchJson(`/api/admin/sections/${containerId}`, { method: 'PATCH', body: JSON.stringify({ props: newProps }) });
          const data = await fetchJson(`/api/admin/pages/${id}`);
          setSections(data.sections || []);
        }
        toast.showToast('Child added', 'success');
      } catch (err: any) {
        toast.showToast('Failed to add child: ' + (err?.message || String(err)), 'error');
      }
    }
  }

  async function handleDropIntoContainer(targetContainerId: string) {
    const dragged = draggingId;
    if (!dragged) return;
    // find dragged and current parent
    const { section: draggedSection, parent: fromParent } = findSectionAndParent(sections, dragged);
    if (!draggedSection) return;
    // prevent dropping container into itself or its descendant
    if (draggedSection.id === targetContainerId) return;
    const targetContainsDragged = (function checkDescendant(node: any): boolean {
      if (!node || !node.props || !node.props.children) return false;
      for (const c of node.props.children) {
        if (c.id === draggedSection.id) return true;
        if (c.type === 'container' && checkDescendant(c)) return true;
      }
      return false;
    })(sections.find((s) => s.id === targetContainerId) || null);
    if (targetContainsDragged) return;

    // Remove dragged from its current location
    if (fromParent) {
      // remove child from parent's children
      const parent = fromParent;
      const newChildren = (parent.props?.children || []).filter((c: any) => c.id !== draggedSection.id);
      const newParentProps = { ...(parent.props || {}), children: newChildren };
      setSections((prev) => prev.map((s) => (s.id === parent.id ? { ...s, props: newParentProps } : s)));
      // persist parent change if not preview
      if (!previewMode) {
        try {
          await fetchJson(`/api/admin/sections/${parent.id}`, { method: 'PATCH', body: JSON.stringify({ props: newParentProps }) });
        } catch (err: any) {
          toast.showToast('Failed to remove from previous parent: ' + (err?.message || String(err)), 'error');
        }
      }
    } else {
      // dragged is top-level: remove it from sections list
      setSections((prev) => prev.filter((s) => s.id !== draggedSection.id));
      if (!previewMode) {
        try {
          await fetchJson(`/api/admin/sections/${draggedSection.id}`, { method: 'DELETE' });
        } catch (err: any) {
          toast.showToast('Failed to remove original section: ' + (err?.message || String(err)), 'error');
        }
      }
    }

    // Add draggedSection as child of target container (create new id for child to avoid id collisions)
    const { section: targetContainer } = findSectionAndParent(sections, targetContainerId);
    if (!targetContainer) return;
    const newChild = { id: generateId(), type: draggedSection.type, props: draggedSection.props };
    const updatedChildren = [...(targetContainer.props?.children || []), newChild];
    const newTargetProps = { ...(targetContainer.props || {}), children: updatedChildren };
    setSections((prev) => prev.map((s) => (s.id === targetContainer.id ? { ...s, props: newTargetProps } : s)));
    // if not preview, persist target container
    if (!previewMode) {
      try {
        await fetchJson(`/api/admin/sections/${targetContainer.id}`, { method: 'PATCH', body: JSON.stringify({ props: newTargetProps }) });
        const data = await fetchJson(`/api/admin/pages/${id}`);
        setSections(data.sections || []);
      } catch (err: any) {
        toast.showToast('Failed to insert into target container: ' + (err?.message || String(err)), 'error');
      }
    }
    // select new child
    setSelectedId(newChild.id);
    setDraggingId(null);
  }

  async function moveSection(sectionId: string, direction: 'up' | 'down') {
    try {
      await fetchJson(`/api/admin/pages/${id}/sections/${sectionId}/move`, { method: 'POST', body: JSON.stringify({ direction }) });
      // reload sections
      const data = await fetchJson(`/api/admin/pages/${id}`);
      setSections(data.sections || []);
    } catch (err: any) {
      toast.showToast('Failed to move section: ' + (err?.message || String(err)), 'error');
    }
  }

  async function deleteSection(sectionId: string) {
    if (!confirm('Delete this section?')) return;
    try {
      await fetchJson(`/api/admin/sections/${sectionId}`, { method: 'DELETE' });
      setSections((prev) => prev.filter((s) => s.id !== sectionId));
      if (selectedId === sectionId) setSelectedId(null);
    } catch (err: any) {
      toast.showToast('Failed to delete section: ' + (err?.message || String(err)), 'error');
    }
  }

  function selectSection(sectionId: string) {
    setSelectedId(sectionId);
  }

  function findSectionAndParent(list: any[], id: string | null) {
    if (!id) return { section: null, parent: null };
    // recursive search
    function recurse(list: any[], parent: any | null): any {
      for (const s of list) {
        if (s.id === id) return { section: s, parent };
        const children = s?.props?.children || [];
        if (children && children.length) {
          const found = recurse(children, s);
          if (found) return found;
        }
      }
      return null;
    }
    const top = recurse(list, null);
    if (top) return top;
    return { section: null, parent: null };
  }

  const { section: selectedSection, parent: selectedParent } = findSectionAndParent(sections, selectedId);

  useEffect(() => {
    setLocal(selectedSection ? selectedSection.props : null);
  }, [selectedSection]);

  async function saveSection(updatedProps: any) {
    if (!selectedSection) return;
    try {
      setSavingSectionId(selectedSection.id);
      // client-side validations
      // small client-side validation for a couple types
      if (selectedSection.type === 'hero') {
        if (!updatedProps?.title) {
          toast.showToast('Hero title is required', 'error');
          return;
        }
      }
      if (selectedSection.type === 'testimonialsMarquee') {
        // if itemsRaw is present (we store the raw textarea there), parse it
        if (typeof updatedProps.itemsRaw === 'string') {
          try {
            updatedProps.items = JSON.parse(updatedProps.itemsRaw || '[]');
            delete updatedProps.itemsRaw;
          } catch (e: any) {
            toast.showToast('Invalid testimonials JSON', 'error');
            return;
          }
        } else if (typeof updatedProps.items === 'string') {
          try {
            updatedProps.items = JSON.parse(updatedProps.items || '[]');
          } catch (e: any) {
            toast.showToast('Invalid testimonials JSON', 'error');
            return;
          }
        }
      }
      if (selectedParent) {
        // build updated sections tree by replacing selectedSection props
        function replaceNodeInList(list: any[], id: string, updater: (n: any) => any): any[] {
          return list.map((n) => {
            if (n.id === id) return updater(n);
            if (n.props?.children) return { ...n, props: { ...(n.props || {}), children: replaceNodeInList(n.props.children, id, updater) } };
            return n;
          });
        }
        const updatedSections = replaceNodeInList(sections, selectedSection.id, (n: any) => ({ ...n, props: updatedProps }));
        // find top-level section id that contains the selectedSection
        function findTopLevelId(list: any[], id: string): string | null {
          for (const s of list) {
            if (s.id === id) return s.id;
            const stack = [...(s.props?.children || [])];
            while (stack.length) {
              const cur = stack.shift();
              if (!cur) continue;
              if (cur.id === id) return s.id;
              if (cur.props?.children) stack.push(...cur.props.children);
            }
          }
          return null;
        }
        const topId = findTopLevelId(updatedSections, selectedSection.id) || selectedSection.id;
        const topSection = updatedSections.find((s) => s.id === topId);
        if (!topSection) throw new Error('top-level section not found');
        // persist the entire top-level section props
        const res = await fetchJson(`/api/admin/sections/${topSection.id}`, { method: 'PATCH', body: JSON.stringify({ props: topSection.props }) });
        const updatedTop: Section = res.section;
        // update local sections with the persisted top-level section
        setSections((prev) => prev.map((s) => (s.id === updatedTop.id ? updatedTop : s)));
        // clear changedSections entry for top-level
        setChangedSections((prev) => {
          const copy = { ...(prev || {}) };
          delete copy[topSection.id];
          return copy;
        });
        toast.showToast('Saved', 'success');
      } else {
        const res = await fetchJson(`/api/admin/sections/${selectedSection.id}`, { method: 'PATCH', body: JSON.stringify({ props: updatedProps }) });
        const updated: Section = res.section;
        setSections((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
        // clear changedSections entry if present
        setChangedSections((prev) => {
          const copy = { ...(prev || {}) };
          delete copy[selectedSection.id];
          return copy;
        });
        toast.showToast('Saved', 'success');
      }
    } catch (err: any) {
      toast.showToast('Failed to save: ' + (err?.message || String(err)), 'error');
    } finally {
      setSavingSectionId(null);
    }
  }

  function generateId() {
    return 'c_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function applyLocalEdit(sectionId: string, newProps: any) {
    if (!sectionId) return;
    // recursive replace helper
    function replaceNodeInList(list: any[], id: string, updater: (n: any) => any): any[] {
      return list.map((n) => {
        if (n.id === id) return updater(n);
        if (n.props?.children) return { ...n, props: { ...(n.props || {}), children: replaceNodeInList(n.props.children, id, updater) } };
        return n;
      });
    }

    // compute new sections tree by replacing the target node's props
    const updatedSections = replaceNodeInList(sections, sectionId, (n: any) => ({ ...n, props: newProps }));
    setSections(updatedSections);

    // helper: find which top-level section contains this id
    function findTopLevelId(list: any[], id: string): string | null {
      for (const s of list) {
        if (s.id === id) return s.id;
        // depth-first search
        const stack = [...(s.props?.children || [])];
        while (stack.length) {
          const cur = stack.shift();
          if (!cur) continue;
          if (cur.id === id) return s.id;
          if (cur.props?.children) stack.push(...cur.props.children);
        }
      }
      return null;
    }

    const topId = findTopLevelId(updatedSections, sectionId) || sectionId;
    const top = updatedSections.find((s) => s.id === topId);
    if (top) {
      setChangedSections((prev) => ({ ...(prev || {}), [top.id]: top.props }));
    }

    if (selectedId === sectionId) setLocal(newProps);
  }

  async function saveAllChanges() {
    const entries = Object.entries(changedSections || {});
    if (entries.length === 0 && JSON.stringify(page?.design || {}) === JSON.stringify(pageDesign || {})) {
      toast.showToast('No changes to save', 'info');
      return;
    }
    try {
      toast.showToast('Saving changes…', 'info');
      // persist sections
      await Promise.all(entries.map(([id, props]) => fetchJson(`/api/admin/sections/${id}`, { method: 'PATCH', body: JSON.stringify({ props }) })));
      // persist page design if changed
      if (JSON.stringify(page?.design || {}) !== JSON.stringify(pageDesign || {})) {
        await fetchJson(`/api/admin/pages/${id}`, { method: 'PATCH', body: JSON.stringify({ design: pageDesign }) });
      }
      // reload
      const data = await fetchJson(`/api/admin/pages/${id}`);
      setPage(data.page);
      setSections(data.sections || []);
      setChangedSections({});
      toast.showToast('All changes saved', 'success');
    } catch (err: any) {
      toast.showToast('Failed to save changes: ' + (err?.message || String(err)), 'error');
    }
  }

  async function publishChanges() {
    try {
      await saveAllChanges();
      // set published status
      const res = await fetchJson(`/api/admin/pages/${id}`, { method: 'PATCH', body: JSON.stringify({ status: 'published' }) });
      setPage(res.page);
      toast.showToast('Published', 'success');
    } catch (err: any) {
      toast.showToast('Failed to publish: ' + (err?.message || String(err)), 'error');
    }
  }

  function discardChanges() {
    if (!confirm('Discard all local changes?')) return;
    load();
    setChangedSections({});
    setPreviewMode(false);
    toast.showToast('Local changes discarded', 'info');
  }

  async function openImport() {
    try {
      const res = await fetchJson('/api/admin/templates');
      setTemplates(res.templates || []);
      setImportOpen(true);
    } catch (err: any) {
      toast.showToast('Failed to load templates: ' + (err?.message || String(err)), 'error');
    }
  }

  async function importTemplate(t: Template) {
    try {
      // deep clone props and regenerate ids for children to avoid collisions when importing multiple times
      function cloneAndRegenerate(n: any): any {
        if (n === null || n === undefined) return n;
        if (Array.isArray(n)) return n.map(cloneAndRegenerate);
        if (typeof n !== 'object') return n;
        const copy: any = { ...n };
        // if node has an id, replace it with a fresh generated id
        if (copy.id) copy.id = generateId();
        // recurse into props.children if present
        if (copy.props && Array.isArray(copy.props.children)) {
          copy.props = { ...(copy.props || {}), children: copy.props.children.map(cloneAndRegenerate) };
        }
        // also handle generic children arrays on the node itself
        if (Array.isArray(copy.children)) copy.children = copy.children.map(cloneAndRegenerate);
        // recurse into any nested objects
        for (const k of Object.keys(copy)) {
          if (k === 'props' || k === 'children' || k === 'id') continue;
          copy[k] = cloneAndRegenerate(copy[k]);
        }
        return copy;
      }

      const newProps = cloneAndRegenerate(t.props);

      // inject template CSS into the editor preview if provided
      if (t.cssHref) {
        try {
          const href = t.cssHref;
          if (!document.querySelector(`link[data-template-css][href="${href}"]`)) {
            const l = document.createElement('link');
            l.rel = 'stylesheet';
            l.href = href;
            l.setAttribute('data-template-css', t.id);
            document.head.appendChild(l);
          }
        } catch (e) {
          // ignore CSS injection failures
        }
      }

      const res = await fetchJson(`/api/admin/pages/${id}/sections`, { method: 'POST', body: JSON.stringify({ type: t.type, props: newProps, cssHref: t.cssHref }) });
      setSections((prev) => [...prev, res.section].sort((a, b) => a.order - b.order));
      setImportOpen(false);
      toast.showToast('Template imported', 'success');
    } catch (err: any) {
      toast.showToast('Failed to import template: ' + (err?.message || String(err)), 'error');
    }
  }
  async function patchSectionRemote(sectionId: string, updatedProps: any) {
    try {
      // find whether this id is a child
      const { section: sec, parent } = findSectionAndParent(sections, sectionId);
      const targetType = sec?.type ?? sections.find((x) => x.id === sectionId)?.type;
      if (targetType === 'hero') {
        if (!updatedProps?.title) {
          toast.showToast('Hero title is required', 'error');
          return;
        }
      }
      if (targetType === 'testimonialsMarquee') {
        if (typeof updatedProps.itemsRaw === 'string') {
          try {
            updatedProps.items = JSON.parse(updatedProps.itemsRaw || '[]');
            delete updatedProps.itemsRaw;
          } catch (e: any) {
            toast.showToast('Invalid testimonials JSON', 'error');
            return;
          }
        }
      }
      if (parent) {
        // replace nested node inside top-level section and persist top-level
        function replaceNodeInList(list: any[], id: string, updater: (n: any) => any): any[] {
          return list.map((n) => {
            if (n.id === id) return updater(n);
            if (n.props?.children) return { ...n, props: { ...(n.props || {}), children: replaceNodeInList(n.props.children, id, updater) } };
            return n;
          });
        }
        const updatedSections = replaceNodeInList(sections, sectionId, (n: any) => ({ ...n, props: updatedProps }));
        function findTopLevelId(list: any[], id: string): string | null {
          for (const s of list) {
            if (s.id === id) return s.id;
            const stack = [...(s.props?.children || [])];
            while (stack.length) {
              const cur = stack.shift();
              if (!cur) continue;
              if (cur.id === id) return s.id;
              if (cur.props?.children) stack.push(...cur.props.children);
            }
          }
          return null;
        }
        const topId = findTopLevelId(updatedSections, sectionId) || sectionId;
        const topSection = updatedSections.find((s) => s.id === topId)!;
        const res = await fetchJson(`/api/admin/sections/${topSection.id}`, { method: 'PATCH', body: JSON.stringify({ props: topSection.props }) });
        const updatedTop: Section = res.section;
        setSections((prev) => prev.map((s) => (s.id === updatedTop.id ? updatedTop : s)));
        setChangedSections((prev) => {
          const copy = { ...(prev || {}) };
          delete copy[topSection.id];
          return copy;
        });
        toast.showToast('Saved', 'success');
      } else {
        const res = await fetchJson(`/api/admin/sections/${sectionId}`, { method: 'PATCH', body: JSON.stringify({ props: updatedProps }) });
        const updated: Section = res.section;
        setSections((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
        setChangedSections((prev) => {
          const copy = { ...(prev || {}) };
          delete copy[sectionId];
          return copy;
        });
        toast.showToast('Saved', 'success');
      }
    } catch (err: any) {
      toast.showToast('Failed to save: ' + (err?.message || String(err)), 'error');
    }
  }
  function renderEditForm() {
    if (!selectedSection) return <div className="p-4">Select a section to edit</div>;
    const { type } = selectedSection;

    function setField(path: string, value: any) {
      const newLocal = { ...(local || {}), [path]: value };
      setLocal(newLocal);
      // apply locally immediately so preview updates in real-time
      // selectedSection may be a child or top-level; use its id
      if (selectedSection && selectedSection.id) applyLocalEdit(selectedSection.id, newLocal);
    }

    // container child selection is shown inside the main container editor below

    if (!local) return <div className="p-4">Loading…</div>;

    // Design controls (available for all section types)
    const designControls = (
      <div className="border rounded p-3 mb-3">
        <div className="text-sm font-medium mb-2">Design</div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs text-slate-600">Margin (px)</label>
            <div className="grid grid-cols-2 gap-2">
              <input value={((local?.margin && local.margin.split && (local.margin.split(' ')[0] || '').replace('px', '')) || '0')} onChange={(e) => {
                const parts = (local?.margin || '0px 0px 0px 0px').split(' ');
                parts[0] = `${Number(e.target.value) || 0}px`;
                setField('margin', `${parts[0]} ${parts[1] || '0px'} ${parts[2] || '0px'} ${parts[3] || '0px'}`);
              }} className="mt-1 w-full rounded border px-2 py-1" placeholder="Top" />
              <input value={((local?.margin && local.margin.split && (local.margin.split(' ')[1] || '').replace('px', '')) || '0')} onChange={(e) => {
                const parts = (local?.margin || '0px 0px 0px 0px').split(' ');
                parts[1] = `${Number(e.target.value) || 0}px`;
                setField('margin', `${parts[0] || '0px'} ${parts[1]} ${parts[2] || '0px'} ${parts[3] || '0px'}`);
              }} className="mt-1 w-full rounded border px-2 py-1" placeholder="Right" />
              <input value={((local?.margin && local.margin.split && (local.margin.split(' ')[2] || '').replace('px', '')) || '0')} onChange={(e) => {
                const parts = (local?.margin || '0px 0px 0px 0px').split(' ');
                parts[2] = `${Number(e.target.value) || 0}px`;
                setField('margin', `${parts[0] || '0px'} ${parts[1] || '0px'} ${parts[2]} ${parts[3] || '0px'}`);
              }} className="mt-1 w-full rounded border px-2 py-1" placeholder="Bottom" />
              <input value={((local?.margin && local.margin.split && (local.margin.split(' ')[3] || '').replace('px', '')) || '0')} onChange={(e) => {
                const parts = (local?.margin || '0px 0px 0px 0px').split(' ');
                parts[3] = `${Number(e.target.value) || 0}px`;
                setField('margin', `${parts[0] || '0px'} ${parts[1] || '0px'} ${parts[2] || '0px'} ${parts[3]}`);
              }} className="mt-1 w-full rounded border px-2 py-1" placeholder="Left" />
            </div>
          </div>
          <div>
            <label className="block text-xs text-slate-600">Align</label>
            <select value={local?.align || 'left'} onChange={(e) => setField('align', e.target.value)} className="mt-1 w-full rounded border px-2 py-1">
              <option value="left">Left</option>
              <option value="center">Center</option>
              <option value="right">Right</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-600">Width</label>
            <select value={local?.maxWidth || 'medium'} onChange={(e) => setField('maxWidth', e.target.value)} className="mt-1 w-full rounded border px-2 py-1">
              <option value="narrow">Narrow</option>
              <option value="medium">Medium</option>
              <option value="wide">Wide</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-600">Background</label>
            <select value={local?.bg || 'none'} onChange={(e) => setField('bg', e.target.value === 'none' ? undefined : e.target.value)} className="mt-1 w-full rounded border px-2 py-1">
              <option value="none">None</option>
              <option value="white">White</option>
              <option value="gray">Gray</option>
              <option value="sky">Sky</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-600">Padding</label>
            <select value={local?.padding || 'medium'} onChange={(e) => setField('padding', e.target.value)} className="mt-1 w-full rounded border px-2 py-1">
              <option value="small">Small</option>
              <option value="medium">Medium</option>
              <option value="large">Large</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 mt-3">
          <div>
            <label className="block text-xs text-slate-600">Font family</label>
            <select value={local?.fontFamily || 'inherit'} onChange={(e) => setField('fontFamily', e.target.value)} className="mt-1 w-full rounded border px-2 py-1">
              <option value="inherit">Inherit</option>
              <option value="Roboto, sans-serif">Roboto</option>
              <option value="Inter, sans-serif">Inter</option>
              <option value="Arial, sans-serif">Arial</option>
              <option value="serif">Serif</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-600">Font size (px)</label>
            <input type="number" value={local?.fontSizePx ?? 0} onChange={(e) => setField('fontSizePx', Number(e.target.value))} className="mt-1 w-full rounded border px-2 py-1" />
          </div>
          <div>
            <label className="block text-xs text-slate-600">Text color</label>
            <div className="flex gap-2">
              <input type="color" value={local?.textColor || '#111827'} onChange={(e) => setField('textColor', e.target.value)} className="mt-1 w-16 h-9 p-0 border rounded" />
              <input value={local?.textColor || '#111827'} onChange={(e) => setField('textColor', e.target.value)} className="mt-1 w-full rounded border px-2 py-1" />
            </div>
          </div>
          <div>
            <label className="block text-xs text-slate-600">Background</label>
            <div className="flex gap-2">
              <input type="color" value={local?.bgColor || '#ffffff'} onChange={(e) => setField('bgColor', e.target.value)} className="mt-1 w-16 h-9 p-0 border rounded" />
              <input value={local?.bgColor || '#ffffff'} onChange={(e) => setField('bgColor', e.target.value)} className="mt-1 w-full rounded border px-2 py-1" />
            </div>
          </div>
          <div>
            <label className="block text-xs text-slate-600">Hover text</label>
            <div className="flex gap-2">
              <input type="color" value={local?.hoverTextColor || '#000000'} onChange={(e) => setField('hoverTextColor', e.target.value)} className="mt-1 w-16 h-9 p-0 border rounded" />
              <input value={local?.hoverTextColor || '#000000'} onChange={(e) => setField('hoverTextColor', e.target.value)} className="mt-1 w-full rounded border px-2 py-1" />
            </div>
          </div>
          <div>
            <label className="block text-xs text-slate-600">Hover background</label>
            <div className="flex gap-2">
              <input type="color" value={local?.hoverBgColor || '#ffffff'} onChange={(e) => setField('hoverBgColor', e.target.value)} className="mt-1 w-16 h-9 p-0 border rounded" />
              <input value={local?.hoverBgColor || '#ffffff'} onChange={(e) => setField('hoverBgColor', e.target.value)} className="mt-1 w-full rounded border px-2 py-1" />
            </div>
          </div>
          <div>
            <label className="block text-xs text-slate-600">Border radius (px)</label>
            <input type="number" value={local?.borderRadius ?? 0} onChange={(e) => setField('borderRadius', Number(e.target.value))} className="mt-1 w-full rounded border px-2 py-1" />
          </div>
          <div>
            <label className="block text-xs text-slate-600">Border width (px)</label>
            <input type="number" value={local?.borderWidth ?? 0} onChange={(e) => setField('borderWidth', Number(e.target.value))} className="mt-1 w-full rounded border px-2 py-1" />
          </div>
          <div>
            <label className="block text-xs text-slate-600">Border color</label>
            <input type="color" value={local?.borderColor || '#e5e7eb'} onChange={(e) => setField('borderColor', e.target.value)} className="mt-1 w-full h-9 p-0 border rounded" />
          </div>
          <div>
            <label className="block text-xs text-slate-600">Vertical align</label>
            <select value={local?.verticalAlign || 'top'} onChange={(e) => setField('verticalAlign', e.target.value)} className="mt-1 w-full rounded border px-2 py-1">
              <option value="top">Top</option>
              <option value="center">Center</option>
              <option value="bottom">Bottom</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-600">Padding (px)</label>
            <input type="number" value={local?.paddingPx ?? 0} onChange={(e) => setField('paddingPx', Number(e.target.value))} className="mt-1 w-full rounded border px-2 py-1" />
          </div>
        </div>
      </div>
    );

    if (type === 'heading') {
      return (
        <div className="p-4">
          {designControls}
          <label className="block text-sm font-medium">Text</label>
          <input value={local?.text || ''} onChange={(e) => setField('text', e.target.value)} className="mt-1 w-full rounded border px-2 py-1" />
          <label className="block text-sm font-medium mt-3">Align</label>
          <select value={local?.align || 'left'} onChange={(e) => setField('align', e.target.value)} className="mt-1 w-full rounded border px-2 py-1">
            <option value="left">Left</option>
            <option value="center">Center</option>
            <option value="right">Right</option>
          </select>
          <div className="mt-4 flex gap-2">
            <button className="rounded bg-blue-600 px-3 py-1 text-white" onClick={() => saveSection(local)}>Save</button>
            <button className="rounded border px-3 py-1" onClick={() => setLocal(selectedSection.props)}>Reset</button>
          </div>
        </div>
      );
    }

    if (type === 'paragraph') {
      return (
        <div className="p-4">
          {designControls}
          <label className="block text-sm font-medium">Text</label>
          <textarea value={local?.text || ''} onChange={(e) => setField('text', e.target.value)} className="mt-1 w-full rounded border px-2 py-1 h-40" />
          <div className="mt-4 flex gap-2">
            <button className="rounded bg-blue-600 px-3 py-1 text-white" onClick={() => saveSection(local)}>Save</button>
          </div>
        </div>
      );
    }

    if (type === 'image') {
      return (
        <div className="p-4">
          {designControls}
          <label className="block text-sm font-medium">Image Src</label>
          <div className="flex gap-2">
            <input value={local?.src || ''} onChange={(e) => setField('src', e.target.value)} className="mt-1 w-full rounded border px-2 py-1" />
            <label className="inline-flex items-center gap-2 cursor-pointer rounded border px-2 py-1 bg-white">
              <input type="file" accept="image/*" className="hidden" onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                try {
                  const url = await uploadImageFile(f);
                  setField('src', url);
                  toast.showToast('Image uploaded', 'success');
                } catch (err: any) {
                  toast.showToast('Upload failed: ' + (err?.message || String(err)), 'error');
                }
              }} />
              {uploading ? 'Uploading…' : 'Upload'}
            </label>
          </div>
          <label className="block text-sm font-medium mt-3">Alt</label>
          <input value={local?.alt || ''} onChange={(e) => setField('alt', e.target.value)} className="mt-1 w-full rounded border px-2 py-1" />
          <label className="block text-sm font-medium mt-3">Align</label>
          <select value={local?.align || 'center'} onChange={(e) => setField('align', e.target.value)} className="mt-1 w-full rounded border px-2 py-1">
            <option value="left">Left</option>
            <option value="center">Center</option>
            <option value="right">Right</option>
          </select>
          <div className="mt-4 flex gap-2">
            <button className="rounded bg-blue-600 px-3 py-1 text-white" disabled={savingSectionId === selectedSection?.id} onClick={() => saveSection(local)}>{savingSectionId === selectedSection?.id ? 'Saving…' : 'Save'}</button>
          </div>
        </div>
      );
    }

    if (type === 'hero') {
      return (
        <div className="p-4 space-y-3">
          {designControls}

          <div className="grid grid-cols-2 gap-2 items-center">
            <label className="text-sm">Show Text</label>
            <input type="checkbox" checked={local?.showText ?? true} onChange={(e) => setField('showText', e.target.checked)} />
            <label className="text-sm">Show Image</label>
            <input type="checkbox" checked={local?.showImage ?? true} onChange={(e) => setField('showImage', e.target.checked)} />
          </div>

          <label className="block text-sm font-medium">Badge</label>
          <input value={local?.badge || ''} onChange={(e) => setField('badge', e.target.value)} className="mt-1 w-full rounded border px-2 py-1" />

          <label className="block text-sm font-medium mt-2">Title</label>
          <input value={local?.title || ''} onChange={(e) => setField('title', e.target.value)} className="mt-1 w-full rounded border px-2 py-1" />

          <label className="block text-sm font-medium mt-2">Subtitle</label>
          <textarea value={local?.subtitle || ''} onChange={(e) => setField('subtitle', e.target.value)} className="mt-1 w-full rounded border px-2 py-1" />

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-sm font-medium mt-2">Primary CTA Text</label>
              <input value={local?.primaryCtaText || ''} onChange={(e) => setField('primaryCtaText', e.target.value)} className="mt-1 w-full rounded border px-2 py-1" />
            </div>
            <div>
              <label className="block text-sm font-medium mt-2">Primary CTA Href</label>
              <input value={local?.primaryCtaHref || ''} onChange={(e) => setField('primaryCtaHref', e.target.value)} className="mt-1 w-full rounded border px-2 py-1" />
            </div>
          </div>

          <div className="mt-3">
            <div className="text-sm font-medium">Primary Button Style</div>
            <div className="grid grid-cols-2 gap-2 mt-2">
              <div>
                <label className="block text-xs text-slate-600">Background</label>
                <input value={local?.primaryBtnBg || ''} onChange={(e) => setField('primaryBtnBg', e.target.value)} placeholder="css color or var(...)" className="mt-1 w-full rounded border px-2 py-1" />
              </div>
              <div>
                <label className="block text-xs text-slate-600">Text color</label>
                <input value={local?.primaryBtnColor || ''} onChange={(e) => setField('primaryBtnColor', e.target.value)} className="mt-1 w-full rounded border px-2 py-1" />
              </div>
            </div>
            <div className="grid grid-cols-4 gap-2 mt-2">
              <div>
                <label className="block text-xs text-slate-600">Pad Top</label>
                <input type="number" value={local?.primaryBtnPaddingTop ?? ''} onChange={(e) => setField('primaryBtnPaddingTop', e.target.value === '' ? undefined : Number(e.target.value))} className="mt-1 w-full rounded border px-2 py-1" />
              </div>
              <div>
                <label className="block text-xs text-slate-600">Pad Right</label>
                <input type="number" value={local?.primaryBtnPaddingRight ?? ''} onChange={(e) => setField('primaryBtnPaddingRight', e.target.value === '' ? undefined : Number(e.target.value))} className="mt-1 w-full rounded border px-2 py-1" />
              </div>
              <div>
                <label className="block text-xs text-slate-600">Pad Bottom</label>
                <input type="number" value={local?.primaryBtnPaddingBottom ?? ''} onChange={(e) => setField('primaryBtnPaddingBottom', e.target.value === '' ? undefined : Number(e.target.value))} className="mt-1 w-full rounded border px-2 py-1" />
              </div>
              <div>
                <label className="block text-xs text-slate-600">Pad Left</label>
                <input type="number" value={local?.primaryBtnPaddingLeft ?? ''} onChange={(e) => setField('primaryBtnPaddingLeft', e.target.value === '' ? undefined : Number(e.target.value))} className="mt-1 w-full rounded border px-2 py-1" />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 mt-2">
              <div>
                <label className="block text-xs text-slate-600">Border width (px)</label>
                <input type="number" value={local?.primaryBtnBorderWidth ?? ''} onChange={(e) => setField('primaryBtnBorderWidth', e.target.value === '' ? undefined : Number(e.target.value))} className="mt-1 w-full rounded border px-2 py-1" />
              </div>
              <div>
                <label className="block text-xs text-slate-600">Border color</label>
                <input type="color" value={local?.primaryBtnBorderColor || '#0b72b8'} onChange={(e) => setField('primaryBtnBorderColor', e.target.value)} className="mt-1 w-full h-9 p-0 border rounded" />
              </div>
              <div>
                <label className="block text-xs text-slate-600">Border radius (px)</label>
                <input type="number" value={local?.primaryBtnBorderRadius ?? ''} onChange={(e) => setField('primaryBtnBorderRadius', e.target.value === '' ? undefined : Number(e.target.value))} className="mt-1 w-full rounded border px-2 py-1" />
              </div>
            </div>
          </div>

          <div className="mt-3">
            <div className="text-sm font-medium">Secondary Button Style</div>
            <div className="grid grid-cols-2 gap-2 mt-2">
              <div>
                <label className="block text-xs text-slate-600">Background</label>
                <input value={local?.secondaryBtnBg || ''} onChange={(e) => setField('secondaryBtnBg', e.target.value)} placeholder="css color or var(...)" className="mt-1 w-full rounded border px-2 py-1" />
              </div>
              <div>
                <label className="block text-xs text-slate-600">Text color</label>
                <input value={local?.secondaryBtnColor || ''} onChange={(e) => setField('secondaryBtnColor', e.target.value)} className="mt-1 w-full rounded border px-2 py-1" />
              </div>
            </div>
            <div className="grid grid-cols-4 gap-2 mt-2">
              <div>
                <label className="block text-xs text-slate-600">Pad Top</label>
                <input type="number" value={local?.secondaryBtnPaddingTop ?? ''} onChange={(e) => setField('secondaryBtnPaddingTop', e.target.value === '' ? undefined : Number(e.target.value))} className="mt-1 w-full rounded border px-2 py-1" />
              </div>
              <div>
                <label className="block text-xs text-slate-600">Pad Right</label>
                <input type="number" value={local?.secondaryBtnPaddingRight ?? ''} onChange={(e) => setField('secondaryBtnPaddingRight', e.target.value === '' ? undefined : Number(e.target.value))} className="mt-1 w-full rounded border px-2 py-1" />
              </div>
              <div>
                <label className="block text-xs text-slate-600">Pad Bottom</label>
                <input type="number" value={local?.secondaryBtnPaddingBottom ?? ''} onChange={(e) => setField('secondaryBtnPaddingBottom', e.target.value === '' ? undefined : Number(e.target.value))} className="mt-1 w-full rounded border px-2 py-1" />
              </div>
              <div>
                <label className="block text-xs text-slate-600">Pad Left</label>
                <input type="number" value={local?.secondaryBtnPaddingLeft ?? ''} onChange={(e) => setField('secondaryBtnPaddingLeft', e.target.value === '' ? undefined : Number(e.target.value))} className="mt-1 w-full rounded border px-2 py-1" />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 mt-2">
              <div>
                <label className="block text-xs text-slate-600">Border width (px)</label>
                <input type="number" value={local?.secondaryBtnBorderWidth ?? ''} onChange={(e) => setField('secondaryBtnBorderWidth', e.target.value === '' ? undefined : Number(e.target.value))} className="mt-1 w-full rounded border px-2 py-1" />
              </div>
              <div>
                <label className="block text-xs text-slate-600">Border color</label>
                <input type="color" value={local?.secondaryBtnBorderColor || '#e5e7eb'} onChange={(e) => setField('secondaryBtnBorderColor', e.target.value)} className="mt-1 w-full h-9 p-0 border rounded" />
              </div>
              <div>
                <label className="block text-xs text-slate-600">Border radius (px)</label>
                <input type="number" value={local?.secondaryBtnBorderRadius ?? ''} onChange={(e) => setField('secondaryBtnBorderRadius', e.target.value === '' ? undefined : Number(e.target.value))} className="mt-1 w-full rounded border px-2 py-1" />
              </div>
            </div>
          </div>

          <label className="block text-sm font-medium mt-3">Image Src</label>
          <div className="flex gap-2">
            <input value={local?.imageSrc || ''} onChange={(e) => setField('imageSrc', e.target.value)} className="mt-1 w-full rounded border px-2 py-1" />
            <label className="inline-flex items-center gap-2 cursor-pointer rounded border px-2 py-1 bg-white">
              <input type="file" accept="image/*" className="hidden" onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                try {
                  const url = await uploadImageFile(f);
                  setField('imageSrc', url);
                  toast.showToast('Image uploaded', 'success');
                } catch (err: any) {
                  toast.showToast('Upload failed: ' + (err?.message || String(err)), 'error');
                }
              }} />
              {uploading ? 'Uploading…' : 'Upload'}
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-3">
            <div>
              <label className="block text-xs text-slate-600">Image Width (px)</label>
              <input type="number" value={local?.imageWidth ?? ''} onChange={(e) => setField('imageWidth', e.target.value === '' ? undefined : Number(e.target.value))} className="mt-1 w-full rounded border px-2 py-1" />
            </div>
            <div>
              <label className="block text-xs text-slate-600">Image Height (px)</label>
              <input type="number" value={local?.imageHeight ?? ''} onChange={(e) => setField('imageHeight', e.target.value === '' ? undefined : Number(e.target.value))} className="mt-1 w-full rounded border px-2 py-1" />
            </div>
            <div>
              <label className="block text-xs text-slate-600">Image Border Radius (px)</label>
              <input type="number" value={local?.imageBorderRadius ?? ''} onChange={(e) => setField('imageBorderRadius', e.target.value === '' ? undefined : Number(e.target.value))} className="mt-1 w-full rounded border px-2 py-1" />
            </div>
            <div>
              <label className="block text-xs text-slate-600">Image Border Width (px)</label>
              <input type="number" value={local?.imageBorderWidth ?? ''} onChange={(e) => setField('imageBorderWidth', e.target.value === '' ? undefined : Number(e.target.value))} className="mt-1 w-full rounded border px-2 py-1" />
            </div>
            <div>
              <label className="block text-xs text-slate-600">Image Border Color</label>
              <input type="color" value={local?.imageBorderColor || '#e5e7eb'} onChange={(e) => setField('imageBorderColor', e.target.value)} className="mt-1 w-full h-9 p-0 border rounded" />
            </div>
            <div>
              <label className="block text-xs text-slate-600">Image Box Shadow (CSS)</label>
              <input value={local?.imageBoxShadow || ''} onChange={(e) => setField('imageBoxShadow', e.target.value)} placeholder="e.g. 0 10px 30px rgba(0,0,0,0.1)" className="mt-1 w-full rounded border px-2 py-1" />
            </div>
          </div>

          <div className="mt-3">
            <div className="text-sm font-medium">Stats</div>
            <div className="text-xs text-slate-600 mb-2">Edit the small stat cards shown under the image.</div>
            <div className="space-y-2">
              {(local?.stats || []).map((it: any, idx: number) => (
                <div key={idx} className="grid grid-cols-3 gap-2 items-center">
                  <input value={it.value || ''} onChange={(e) => {
                    const copy = (local?.stats || []).slice();
                    copy[idx] = { ...(copy[idx] || {}), value: e.target.value };
                    setField('stats', copy);
                  }} placeholder="Value (e.g. 73+)" className="mt-1 w-full rounded border px-2 py-1" />
                  <input value={it.label || ''} onChange={(e) => {
                    const copy = (local?.stats || []).slice();
                    copy[idx] = { ...(copy[idx] || {}), label: e.target.value };
                    setField('stats', copy);
                  }} placeholder="Label" className="mt-1 w-full rounded border px-2 py-1" />
                  <div className="flex gap-2">
                    <button className="text-xs rounded border px-2 py-1" onClick={() => {
                      if (!confirm('Remove this stat?')) return;
                      const copy = (local?.stats || []).slice(); copy.splice(idx, 1); setField('stats', copy);
                    }}>Remove</button>
                  </div>
                </div>
              ))}
              <div>
                <button className="rounded bg-white px-2 py-1 text-sm" onClick={() => {
                  const copy = (local?.stats || []).slice();
                  copy.push({ value: '0', label: 'Label' });
                  setField('stats', copy);
                }}>+ Add stat</button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-3">
            <div>
              <label className="block text-sm font-medium mt-2">Secondary CTA Text</label>
              <input value={local?.secondaryCtaText || ''} onChange={(e) => setField('secondaryCtaText', e.target.value)} className="mt-1 w-full rounded border px-2 py-1" />
            </div>
            <div>
              <label className="block text-sm font-medium mt-2">Secondary CTA Href</label>
              <input value={local?.secondaryCtaHref || ''} onChange={(e) => setField('secondaryCtaHref', e.target.value)} className="mt-1 w-full rounded border px-2 py-1" />
            </div>
          </div>

          <div className="mt-4 flex gap-2">
            <button className="rounded bg-blue-600 px-3 py-1 text-white" disabled={savingSectionId === selectedSection?.id} onClick={() => saveSection(local)}>{savingSectionId === selectedSection?.id ? 'Saving…' : 'Save'}</button>
            <button className="rounded border px-3 py-1" onClick={() => setLocal(selectedSection.props)}>Reset</button>
          </div>
        </div>
      );
    }

    if (type === 'container') {
      // selectedSection refers to the child object if nested; here selectedSection is container when editing container
      return (
        <div className="p-4">
          {designControls}
          <label className="block text-sm font-medium">Columns</label>
          <select value={local?.columns || 1} onChange={(e) => setField('columns', Number(e.target.value))} className="mt-1 w-full rounded border px-2 py-1">
            <option value={1}>1</option>
            <option value={2}>2</option>
            <option value={3}>3</option>
            <option value={4}>4</option>
            <option value={5}>5</option>
            <option value={6}>6</option>
          </select>
          <div className="mt-2">
            <label className="block text-sm font-medium">Rows</label>
            <select value={local?.rows || 1} onChange={(e) => setField('rows', Number(e.target.value))} className="mt-1 w-full rounded border px-2 py-1">
              <option value={1}>1</option>
              <option value={2}>2</option>
              <option value={3}>3</option>
              <option value={4}>4</option>
              <option value={5}>5</option>
              <option value={6}>6</option>
            </select>
          </div>
          <div className="mt-3">
            <div className="text-sm font-medium">Children</div>
            <div className="text-xs text-slate-600 mb-2">{(local?.children || []).length} child slots</div>
            <div className="space-y-2">
              {(local?.children || []).map((c: any, idx: number) => (
                <div key={c.id} className="flex items-center justify-between rounded border px-2 py-1">
                  <div className="text-sm">{(c.type || 'child').charAt(0).toUpperCase() + (c.type || 'child').slice(1)} {idx + 1}</div>
                  <div className="flex items-center gap-2">
                    <button className="text-xs rounded border px-2 py-1" onClick={() => {
                      const ok = confirm(`Edit ${ (c.type || 'child') } ${idx + 1}?`);
                      if (!ok) return;
                      // select the child and switch to Style tab for editing
                      setSelectedId(c.id);
                      setLeftTab('style');
                      toast.showToast(`Editing ${ (c.type || 'child') } ${idx + 1}`, 'info');
                    }}>Edit</button>
                    <button className="text-xs rounded border px-2 py-1" onClick={() => {
                      // quick remove child
                      if (!confirm('Remove this child from container?')) return;
                      const newChildren = (local?.children || []).filter((x: any) => x.id !== c.id);
                      setField('children', newChildren);
                    }}>Remove</button>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-2 flex gap-2">
              <button className="rounded bg-blue-600 px-3 py-1 text-white" onClick={() => saveSection(local)}>Save</button>
              <button className="rounded border px-3 py-1" onClick={() => setLocal(selectedSection.props)}>Reset</button>
            </div>
          </div>
        </div>
      );
    }

    if (type === 'button') {
      return (
        <div className="p-4">
          {designControls}
          <label className="block text-sm font-medium">Display text</label>
          <input value={local?.text || ''} onChange={(e) => setField('text', e.target.value)} className="mt-1 w-full rounded border px-2 py-1" />
          <label className="block text-sm font-medium mt-3">Link (href)</label>
          <input value={local?.href || ''} onChange={(e) => setField('href', e.target.value)} placeholder="e.g. /signup or https://example.com" className="mt-1 w-full rounded border px-2 py-1" />

          <div className="grid grid-cols-2 gap-2 mt-3">
            <div>
              <label className="block text-xs text-slate-600">Padding Top (px)</label>
              <input value={((local?.padding || '0px 0px 0px 0px').split(' ')[0] || '0').replace('px','')} onChange={(e) => {
                const parts = (local?.padding || '0px 0px 0px 0px').split(' ');
                parts[0] = `${Number(e.target.value) || 0}px`;
                setField('padding', `${parts[0]} ${parts[1] || '0px'} ${parts[2] || '0px'} ${parts[3] || '0px'}`);
              }} className="mt-1 w-full rounded border px-2 py-1" />
            </div>
            <div>
              <label className="block text-xs text-slate-600">Padding Right (px)</label>
              <input value={((local?.padding || '0px 0px 0px 0px').split(' ')[1] || '0').replace('px','')} onChange={(e) => {
                const parts = (local?.padding || '0px 0px 0px 0px').split(' ');
                parts[1] = `${Number(e.target.value) || 0}px`;
                setField('padding', `${parts[0] || '0px'} ${parts[1]} ${parts[2] || '0px'} ${parts[3] || '0px'}`);
              }} className="mt-1 w-full rounded border px-2 py-1" />
            </div>
            <div>
              <label className="block text-xs text-slate-600">Padding Bottom (px)</label>
              <input value={((local?.padding || '0px 0px 0px 0px').split(' ')[2] || '0').replace('px','')} onChange={(e) => {
                const parts = (local?.padding || '0px 0px 0px 0px').split(' ');
                parts[2] = `${Number(e.target.value) || 0}px`;
                setField('padding', `${parts[0] || '0px'} ${parts[1] || '0px'} ${parts[2]} ${parts[3] || '0px'}`);
              }} className="mt-1 w-full rounded border px-2 py-1" />
            </div>
            <div>
              <label className="block text-xs text-slate-600">Padding Left (px)</label>
              <input value={((local?.padding || '0px 0px 0px 0px').split(' ')[3] || '0').replace('px','')} onChange={(e) => {
                const parts = (local?.padding || '0px 0px 0px 0px').split(' ');
                parts[3] = `${Number(e.target.value) || 0}px`;
                setField('padding', `${parts[0] || '0px'} ${parts[1] || '0px'} ${parts[2] || '0px'} ${parts[3]}`);
              }} className="mt-1 w-full rounded border px-2 py-1" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-3">
            <div>
              <label className="block text-xs text-slate-600">Text color</label>
              <div className="flex gap-2">
                <input type="color" value={local?.textColor || '#ffffff'} onChange={(e) => setField('textColor', e.target.value)} className="mt-1 w-16 h-9 p-0 border rounded" />
                <input value={local?.textColor || '#ffffff'} onChange={(e) => setField('textColor', e.target.value)} className="mt-1 w-full rounded border px-2 py-1" />
              </div>
            </div>
            <div>
              <label className="block text-xs text-slate-600">Background</label>
              <div className="flex gap-2">
                <input type="color" value={local?.bgColor || '#1f2937'} onChange={(e) => setField('bgColor', e.target.value)} className="mt-1 w-16 h-9 p-0 border rounded" />
                <input value={local?.bgColor || '#1f2937'} onChange={(e) => setField('bgColor', e.target.value)} className="mt-1 w-full rounded border px-2 py-1" />
              </div>
            </div>
            <div>
              <label className="block text-xs text-slate-600">Hover text</label>
              <div className="flex gap-2">
                <input type="color" value={local?.hoverTextColor || '#ffffff'} onChange={(e) => setField('hoverTextColor', e.target.value)} className="mt-1 w-16 h-9 p-0 border rounded" />
                <input value={local?.hoverTextColor || '#ffffff'} onChange={(e) => setField('hoverTextColor', e.target.value)} className="mt-1 w-full rounded border px-2 py-1" />
              </div>
            </div>
            <div>
              <label className="block text-xs text-slate-600">Hover background</label>
              <div className="flex gap-2">
                <input type="color" value={local?.hoverBgColor || '#2563eb'} onChange={(e) => setField('hoverBgColor', e.target.value)} className="mt-1 w-16 h-9 p-0 border rounded" />
                <input value={local?.hoverBgColor || '#2563eb'} onChange={(e) => setField('hoverBgColor', e.target.value)} className="mt-1 w-full rounded border px-2 py-1" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-3">
            <div>
              <label className="block text-xs text-slate-600">Transition</label>
              <select value={local?.transition || 'all .2s ease'} onChange={(e) => setField('transition', e.target.value)} className="mt-1 w-full rounded border px-2 py-1">
                <option value="none">None</option>
                <option value="all .15s ease-in-out">All .15s ease-in-out</option>
                <option value="all .2s ease">All .2s ease</option>
                <option value="all .3s ease">All .3s ease</option>
                <option value="opacity .2s ease">Opacity .2s ease</option>
                <option value="transform .3s cubic-bezier(.2,.9,.2,1)">Transform .3s</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-600">Animation (sec)</label>
              <input type="number" value={local?.animationDurationSec ?? 0} onChange={(e) => setField('animationDurationSec', Number(e.target.value))} className="mt-1 w-full rounded border px-2 py-1" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-3">
            <div>
              <label className="block text-xs text-slate-600">Animation name</label>
              <select value={local?.animation || 'none'} onChange={(e) => setField('animation', e.target.value)} className="mt-1 w-full rounded border px-2 py-1">
                <option value="none">None</option>
                <option value="fadeIn">Fade In</option>
                <option value="slideUp">Slide Up</option>
                <option value="scaleIn">Scale In</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-600">(Preview) Animation enabled</label>
              <div className="mt-1 text-xs text-slate-500">Choose a name and duration to enable an inline animation on the button.</div>
            </div>
          </div>

          <div className="mt-4 flex gap-2">
            <button className="rounded bg-blue-600 px-3 py-1 text-white" onClick={() => saveSection(local)}>Save</button>
          </div>
        </div>
      );
    }

    if (type === 'testimonialsMarquee') {
      // replace raw JSON editor with a friendly people list editor
      const items = local?.items || [];
      return (
        <div className="p-4">
          {designControls}
          <div className="mb-2 flex items-center justify-between">
            <div className="text-sm font-medium">Testimonials</div>
            <button className="text-xs rounded border px-2 py-1" onClick={() => {
              const newItems = [...items, { quote: '', name: '', role: '', stars: 5 }];
              setField('items', newItems);
            }}>+ Add person</button>
          </div>
          <div className="space-y-3">
            {items.length === 0 && <div className="text-slate-500">No testimonials yet</div>}
            {items.map((it: any, idx: number) => (
              <div key={idx} className="border rounded p-3">
                <div className="grid grid-cols-1 gap-2">
                  <label className="block text-xs text-slate-600">Quote</label>
                  <textarea value={it.quote || ''} onChange={(e) => {
                    const copy = items.slice(); copy[idx] = { ...copy[idx], quote: e.target.value }; setField('items', copy);
                  }} className="w-full rounded border px-2 py-1 h-20" />
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-xs text-slate-600">Name</label>
                      <input value={it.name || ''} onChange={(e) => { const copy = items.slice(); copy[idx] = { ...copy[idx], name: e.target.value }; setField('items', copy); }} className="w-full rounded border px-2 py-1" />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-600">Role</label>
                      <input value={it.role || ''} onChange={(e) => { const copy = items.slice(); copy[idx] = { ...copy[idx], role: e.target.value }; setField('items', copy); }} className="w-full rounded border px-2 py-1" />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-600">Stars</label>
                      <input type="number" min={0} max={5} value={it.stars ?? 5} onChange={(e) => { const copy = items.slice(); copy[idx] = { ...copy[idx], stars: Number(e.target.value) || 0 }; setField('items', copy); }} className="w-full rounded border px-2 py-1" />
                    </div>
                  </div>
                  <div className="mt-2 flex gap-2">
                    <button className="rounded border px-2 py-1 text-xs" onClick={() => {
                      const ok = confirm('Remove this testimonial?'); if (!ok) return; const copy = items.slice(); copy.splice(idx, 1); setField('items', copy);
                    }}>Remove</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 flex gap-2">
            <button className="rounded bg-blue-600 px-3 py-1 text-white" onClick={() => saveSection(local)}>Save</button>
          </div>
        </div>
      );
    }

    // default editor: dump props JSON
    return (
      <div className="p-4">
        {designControls}
        <div className="border rounded p-3 mb-3">
          <div className="text-sm font-medium mb-2">Advanced</div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs text-slate-600">Margin (px)</label>
              <input value={local?.margin || ''} onChange={(e) => setField('margin', e.target.value)} placeholder="e.g. 0 0 16 0" className="mt-1 w-full rounded border px-2 py-1" />
            </div>
            <div>
              <label className="block text-xs text-slate-600">Padding (px)</label>
              <input value={local?.advPadding || ''} onChange={(e) => setField('advPadding', e.target.value)} placeholder="e.g. 12 16" className="mt-1 w-full rounded border px-2 py-1" />
            </div>
            <div>
              <label className="block text-xs text-slate-600">Transition/CSS</label>
              <input value={local?.transition || ''} onChange={(e) => setField('transition', e.target.value)} placeholder="e.g. all .2s ease" className="mt-1 w-full rounded border px-2 py-1" />
            </div>
            <div>
              <label className="block text-xs text-slate-600">Animation</label>
              <input value={local?.animation || ''} onChange={(e) => setField('animation', e.target.value)} placeholder="animation-name" className="mt-1 w-full rounded border px-2 py-1" />
            </div>
            <div>
              <label className="block text-xs text-slate-600">Visibility</label>
              <select value={local?.visibility || 'all'} onChange={(e) => setField('visibility', e.target.value)} className="mt-1 w-full rounded border px-2 py-1">
                <option value="all">All</option>
                <option value="desktop">Desktop</option>
                <option value="tablet">Tablet</option>
                <option value="mobile">Mobile</option>
              </select>
            </div>
          </div>
        </div>
        <label className="block text-sm font-medium">Props (JSON)</label>
        <textarea value={JSON.stringify(local || {}, null, 2)} onChange={(e) => setField('raw', e.target.value)} className="mt-1 w-full rounded border px-2 py-1 h-40" />
        <div className="mt-4 flex gap-2">
          <button
            className="rounded bg-blue-600 px-3 py-1 text-white"
            onClick={() => {
              try {
                const parsed = JSON.parse((local && (local.raw ? local.raw : JSON.stringify(local)) as any) as string);
                saveSection(parsed);
              } catch (e: any) {
                toast.showToast('Invalid JSON', 'error');
              }
            }}
          >
            Save
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[70vh] flex flex-col">
      {/* Top bar */}
      <div className="flex items-center justify-between border-b bg-white px-4 py-3">
        <div className="flex items-center gap-3">
          <a className="text-sm font-semibold" href={page ? `/${page.slug}` : '#'} target="_blank" rel="noreferrer">View page</a>
            <button className="rounded border px-3 py-1 text-sm" onClick={() => openImport()}>Import Template</button>
            <button className="rounded border px-3 py-1 text-sm" onClick={() => setPageSettingsOpen(true)}>Page Settings</button>
        </div>
        <div className="flex items-center gap-3">
          <div>
            <span className="text-sm mr-2">Status: </span>
            <span className={`text-sm font-semibold ${page?.status === 'published' ? 'text-green-600' : 'text-slate-600'}`}>{page?.status ?? '—'}</span>
          </div>
          <div className="flex items-center gap-2">
            <button title="Toggle preview mode" className={`rounded px-3 py-1 text-sm ${previewMode ? 'bg-slate-800 text-white' : 'bg-white border'}`} onClick={() => setPreviewMode((p) => !p)}>{previewMode ? 'Preview (local)' : 'Edit (live save)'}</button>
            <button className="rounded bg-blue-600 px-3 py-1 text-white" onClick={() => saveAllChanges()} disabled={Object.keys(changedSections || {}).length === 0 && JSON.stringify(page?.design || {}) === JSON.stringify(pageDesign || {})}>Save changes</button>
            <button className="rounded bg-green-600 px-3 py-1 text-white" onClick={() => publishChanges()} disabled={publishing}>{publishing ? 'Publishing…' : 'Publish'}</button>
            <button className="rounded border px-3 py-1 text-sm" onClick={() => discardChanges()}>Discard</button>
          </div>
        </div>
      </div>

      <div className="flex flex-1">
        {/* Left sidebar */}
        <aside className="w-64 border-r bg-slate-50 p-3">
          <div className="flex gap-2 mb-3">
            <button className={`px-3 py-1 rounded ${leftTab === 'content' ? 'bg-white shadow' : ''}`} onClick={() => setLeftTab('content')}>Content</button>
            <button className={`px-3 py-1 rounded ${leftTab === 'style' ? 'bg-white shadow' : ''}`} onClick={() => setLeftTab('style')}>Style</button>
            <button className={`px-3 py-1 rounded ${leftTab === 'advanced' ? 'bg-white shadow' : ''}`} onClick={() => setLeftTab('advanced')}>Advanced</button>
          </div>
          {leftTab === 'content' && (
            <div className="space-y-3">
              <div>
                <div className="text-xs text-slate-600 font-semibold mb-2">Layout</div>
                <div className="grid grid-cols-2 gap-2">
                  <button className="rounded bg-white px-2 py-2 text-left" onClick={() => {
                    const v = prompt('Columns (1-6)', '1');
                    const n = Math.max(1, Math.min(6, Number(v || 1)));
                    addContainer(n);
                  }}>+ Container</button>
                  <button className="rounded bg-white px-2 py-2 text-left" onClick={() => addContainer(3)}>+ Grid</button>
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-600 font-semibold mb-2">Basic</div>
                <div className="space-y-2">
                  <button className="w-full rounded bg-white px-2 py-2 text-left" onClick={() => addSection('heading')}>+ Heading</button>
                  <button className="w-full rounded bg-white px-2 py-2 text-left" onClick={() => addSection('paragraph')}>+ Paragraph</button>
                    <button className="w-full rounded bg-white px-2 py-2 text-left" onClick={() => addSection('button')}>+ Button</button>
                  <button className="w-full rounded bg-white px-2 py-2 text-left" onClick={() => addSection('image')}>+ Image</button>
                  {/* Two Column and Spacer removed per UX request */}
                  <button className="w-full rounded bg-white px-2 py-2 text-left" onClick={() => addSection('testimonialsMarquee')}>+ Testimonials</button>
                  <button className="w-full rounded bg-white px-2 py-2 text-left" onClick={() => addSection('hero')}>+ Hero</button>
                </div>
              </div>
              {selectedSection && selectedSection.type === 'container' && (
                <div>
                  <div className="text-xs text-slate-600 font-semibold mb-2">Add into Container</div>
                  <div className="grid grid-cols-2 gap-2">
                    <button className="rounded bg-white px-2 py-2 text-left" onClick={() => addChildToContainer(selectedSection.id, 'heading')}>+ Heading</button>
                    <button className="rounded bg-white px-2 py-2 text-left" onClick={() => addChildToContainer(selectedSection.id, 'paragraph')}>+ Paragraph</button>
                    <button className="rounded bg-white px-2 py-2 text-left" onClick={() => addChildToContainer(selectedSection.id, 'button')}>+ Button</button>
                    <button className="rounded bg-white px-2 py-2 text-left" onClick={() => addChildToContainer(selectedSection.id, 'image')}>+ Image</button>
                    {/* Two Column/Spacer child options removed; keep Container */}
                    <button className="rounded bg-white px-2 py-2 text-left" onClick={() => addChildToContainer(selectedSection.id, 'container')}>+ Container</button>
                  </div>
                </div>
              )}
            </div>
          )}
          {leftTab === 'style' && (
              <div>
                <div className="text-sm font-semibold mb-2">Page Design</div>
                <div className="text-xs text-slate-600 mb-3">Global page layout and background settings.</div>
                <div className="grid grid-cols-2 gap-2 mb-3">
                  <div>
                    <label className="block text-xs text-slate-600">Wrapper Width</label>
                    <select value={pageDesign?.wrapperWidth || 'medium'} onChange={(e) => setPageDesign((p: any) => ({ ...(p || {}), wrapperWidth: e.target.value }))} className="mt-1 w-full rounded border px-2 py-1">
                      <option value="narrow">Narrow</option>
                      <option value="medium">Medium</option>
                      <option value="wide">Wide</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-600">Background</label>
                    <select value={pageDesign?.background || 'none'} onChange={(e) => setPageDesign((p: any) => ({ ...(p || {}), background: e.target.value }))} className="mt-1 w-full rounded border px-2 py-1">
                      <option value="none">None</option>
                      <option value="white">White</option>
                      <option value="gray">Gray</option>
                      <option value="sky">Sky</option>
                    </select>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="rounded bg-blue-600 px-3 py-1 text-white" onClick={async () => {
                    try {
                      await fetchJson(`/api/admin/pages/${id}`, { method: 'PATCH', body: JSON.stringify({ design: pageDesign }) });
                      toast.showToast('Page design saved', 'success');
                      const data = await fetchJson(`/api/admin/pages/${id}`);
                      setPage(data.page);
                      setSections(data.sections || []);
                    } catch (err: any) {
                      toast.showToast('Failed to save page design: ' + (err?.message || String(err)), 'error');
                    }
                  }}>Save</button>
                  <button className="rounded border px-3 py-1" onClick={() => setPageDesign(page?.design || {})}>Reset</button>
                </div>
              </div>
          )}
          {leftTab === 'advanced' && (
            <div>
              <div className="text-sm font-semibold mb-2">Advanced</div>
              <div className="text-xs text-slate-600">Advanced controls coming soon.</div>
            </div>
          )}
        </aside>

        {/* Canvas */}
        <main className="flex-1 p-6">
          <div className="space-y-6">
            {sections.length === 0 && <div className="text-slate-500">No sections yet — add one from the left.</div>}
            {sections.map((s) => (
                <div
                key={s.id}
                className="rounded border bg-white shadow-sm"
                draggable
                onDragStart={(e) => { setDraggingId(s.id); e.dataTransfer?.setData('text/plain', s.id); }}
                onDragOver={(e) => e.preventDefault()}
                onDrop={async (e) => {
                  e.preventDefault();
                  const dragged = draggingId || e.dataTransfer?.getData('text/plain');
                  const target = s.id;
                  if (!dragged || dragged === target) return;
                  try {
                    // if target is a container, drop into it
                    if (s.type === 'container') {
                      await handleDropIntoContainer(s.id);
                      return;
                    }
                    const fromIndex = sections.findIndex((x) => x.id === dragged);
                    const toIndex = sections.findIndex((x) => x.id === target);
                    if (fromIndex === -1 || toIndex === -1) return;
                    // build new array with dragged item inserted at target index
                    const newSections = sections.slice();
                    const [item] = newSections.splice(fromIndex, 1);
                    // insert at target index (after removal, target index may have shifted)
                    const insertIndex = fromIndex < toIndex ? toIndex - 1 : toIndex;
                    newSections.splice(insertIndex, 0, item);
                    // reassign orders sequentially and persist changes
                    const patches = newSections.map((sec, idx) => {
                      const newOrder = idx;
                      if (sec.order === newOrder) return null;
                      return fetchJson(`/api/admin/sections/${sec.id}`, { method: 'PATCH', body: JSON.stringify({ order: newOrder }) });
                    }).filter(Boolean) as Promise<any>[];
                    if (patches.length > 0) await Promise.all(patches);
                    const data = await fetchJson(`/api/admin/pages/${id}`);
                    setSections(data.sections || []);
                  } catch (err: any) {
                    toast.showToast('Failed to reorder: ' + (err?.message || String(err)), 'error');
                  } finally {
                    setDraggingId(null);
                  }
                }}
              >
                <div className="flex items-center justify-between px-3 py-2">
                  <div className="flex items-center gap-3">
                    <div className="text-xs font-semibold uppercase text-slate-500">{s.type}</div>
                    <div className="text-sm text-slate-700">{s.props?.title || s.props?.text || ''}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="text-sm rounded border px-2 py-1" onClick={() => moveSection(s.id, 'up')}>↑</button>
                    <button className="text-sm rounded border px-2 py-1" onClick={() => moveSection(s.id, 'down')}>↓</button>
                    <button className="text-sm rounded border px-2 py-1" onClick={() => selectSection(s.id)}>Edit</button>
                    <button className="text-sm rounded border px-2 py-1 text-red-600" onClick={() => deleteSection(s.id)}>Delete</button>
                  </div>
                </div>
                  <div className="p-4">
                  <SectionRenderer section={s} editable={selectedId === s.id} selectedId={selectedId ?? undefined} onEdit={async (sectionId: string, newProps: any) => {
                    // apply locally to the identified section (supports nested children)
                    applyLocalEdit(sectionId, newProps);
                    // if previewMode is disabled, persist immediately
                    if (!previewMode) {
                      await patchSectionRemote(sectionId, newProps);
                    }
                  }} onSelect={(id: string) => selectSection(id)} onDropIntoContainer={(cid: string) => handleDropIntoContainer(cid)} onAddChild={(cid: string, type: string) => addChildToContainer(cid, type)} />
                </div>
              </div>
            ))}
          </div>
        </main>

        {/* Right panel */}
        <aside className="w-96 border-l bg-white">
          <div className="p-3">
            <h3 className="text-sm font-semibold">Inspector</h3>
            <div className="mt-3">{renderEditForm()}</div>
          </div>
        </aside>
      </div>

      {/* Import modal */}
      {importOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40">
          <div className="w-[900px] rounded bg-white p-4">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold">Import Template</h4>
              <button className="text-sm" onClick={() => setImportOpen(false)}>Close</button>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-3">
              {templates.length === 0 && <div className="col-span-3 text-slate-500">No templates</div>}
              {templates.map((t) => (
                <div key={t.id} className="rounded border p-3">
                  {t.thumbnail && (
                    <div className="mb-2">
                      <img src={t.thumbnail} alt={t.name + ' thumbnail'} className="w-full h-28 object-cover rounded" />
                    </div>
                  )}
                  <div className="font-semibold">{t.name}</div>
                  <div className="text-xs text-slate-500">{t.type}</div>
                  <div className="mt-2 flex gap-2">
                    <button className="rounded bg-blue-600 px-2 py-1 text-white text-sm" onClick={() => importTemplate(t)}>Import</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      {/* Page settings modal */}
      {pageSettingsOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40">
          <div className="w-[640px] rounded bg-white p-4">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold">Page Settings</h4>
              <button className="text-sm" onClick={() => setPageSettingsOpen(false)}>Close</button>
            </div>
            <div className="mt-3 space-y-3">
              <div className="text-sm text-slate-600">These settings are applied to the whole page. Current applied values are shown below.</div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-600">Wrapper Width</label>
                  <select value={pageDesign?.wrapperWidth || 'medium'} onChange={(e) => setPageDesign((p: any) => ({ ...(p || {}), wrapperWidth: e.target.value }))} className="mt-1 w-full rounded border px-2 py-1">
                    <option value="narrow">Narrow</option>
                    <option value="medium">Medium</option>
                    <option value="wide">Wide</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-600">Background</label>
                  <select value={pageDesign?.background || 'none'} onChange={(e) => setPageDesign((p: any) => ({ ...(p || {}), background: e.target.value }))} className="mt-1 w-full rounded border px-2 py-1">
                    <option value="none">None</option>
                    <option value="white">White</option>
                    <option value="gray">Gray</option>
                    <option value="sky">Sky</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-600">Page padding (px)</label>
                  <input type="number" value={pageDesign?.pagePaddingPx ?? 0} onChange={(e) => setPageDesign((p:any) => ({ ...(p||{}), pagePaddingPx: Number(e.target.value) }))} className="mt-1 w-full rounded border px-2 py-1" />
                </div>
                <div>
                  <label className="block text-xs text-slate-600">Page padding (sides in px)</label>
                  <input value={pageDesign?.pagePadding || ''} onChange={(e) => setPageDesign((p:any) => ({ ...(p||{}), pagePadding: e.target.value }))} placeholder="e.g. 12px 16px" className="mt-1 w-full rounded border px-2 py-1" />
                </div>
              </div>
              <div className="text-xs text-slate-600">Applied values (for reference):</div>
              <pre className="bg-slate-100 p-2 rounded text-xs">{JSON.stringify(page?.design || pageDesign || {}, null, 2)}</pre>
              <div className="flex gap-2">
                <button className="rounded bg-blue-600 px-3 py-1 text-white" onClick={async () => {
                  try {
                    await fetchJson(`/api/admin/pages/${id}`, { method: 'PATCH', body: JSON.stringify({ design: pageDesign }) });
                    const data = await fetchJson(`/api/admin/pages/${id}`);
                    setPage(data.page);
                    setSections(data.sections || []);
                    setPageSettingsOpen(false);
                    toast.showToast('Page settings saved', 'success');
                  } catch (err: any) {
                    toast.showToast('Failed to save page settings: ' + (err?.message || String(err)), 'error');
                  }
                }}>Save</button>
                <button className="rounded border px-3 py-1" onClick={() => setPageDesign(page?.design || {})}>Reset</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
