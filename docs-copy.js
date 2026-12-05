(() => {
  if (!navigator.clipboard?.writeText) return;
  for (const code of document.querySelectorAll('.static-docs-content pre > code')) {
    const pre = code.parentElement;
    const block = document.createElement('div');
    block.className = 'docs-copy-block';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'docs-copy-button';
    button.textContent = 'Copy';
    button.setAttribute('aria-live', 'polite');
    let reset;
    button.addEventListener('click', async () => {
      clearTimeout(reset);
      try {
        // marked adds a newline at the closing fence. Keep all authored indentation.
        await navigator.clipboard.writeText(code.textContent.replace(/\n$/, ''));
        button.textContent = 'Copied';
      } catch {
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(code);
        selection.removeAllRanges();
        selection.addRange(range);
        button.textContent = 'Use Copy';
      }
      reset = setTimeout(() => { button.textContent = 'Copy'; }, 2000);
    });
    pre.before(block);
    block.append(pre, button);
  }
})();
