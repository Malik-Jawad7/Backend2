
    const form = document.getElementById('contactForm');
    const statusEl = document.getElementById('status');

    form.addEventListener('submit', async (e)=>{
      e.preventDefault();
      statusEl.textContent = 'Sending...';
      statusEl.style.color = 'var(--muted)';

      // Demo only: simulate server response
      setTimeout(()=>{
        statusEl.textContent = 'Message sent successfully!';
        statusEl.style.color = 'var(--accent)';
        form.reset();
      }, 1200);

      // In real project: replace with fetch('/api/contact', {method:'POST', body:FormData})
    });
  