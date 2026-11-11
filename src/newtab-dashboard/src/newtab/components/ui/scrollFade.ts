/**
 * Svelte action: fades the top or bottom edge of a scroll area when more content is there,
 * instead of a hard cut. Sets the classes "fade-top" and "fade-bottom".
 */
export function scrollFade(node: HTMLElement) {
  const update = () => {
    const max = node.scrollHeight - node.clientHeight;
    node.classList.toggle('fade-top', node.scrollTop > 2);
    node.classList.toggle('fade-bottom', max - node.scrollTop > 2);
  };
  const resize = new ResizeObserver(update);
  resize.observe(node);
  const mutation = new MutationObserver(() => {
    for (const child of node.children) resize.observe(child);
    update();
  });
  mutation.observe(node, { childList: true, subtree: true });
  for (const child of node.children) resize.observe(child);
  node.addEventListener('scroll', update, { passive: true });
  update();
  return {
    destroy() {
      resize.disconnect();
      mutation.disconnect();
      node.removeEventListener('scroll', update);
    },
  };
}
