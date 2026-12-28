(() => {
  const waitlist = {'wait-plus': 10394526, 'wait-business': 10394544};
  for (const form of document.querySelectorAll('#newsletterForm,#waitlistForm')) {
    const submit = form.querySelector('[data-kit-submit]'); if (submit) submit.disabled = false;
    form.addEventListener('submit', async e => {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const isWaitlist = form.id === 'waitlistForm';
      const id = isWaitlist ? waitlist[data.get('plan')] : 8566895;
      const status = form.querySelector('[role=status]');
      const button = form.querySelector('[type=submit]');
      if (!id || !status || !button) return;
      const body = new URLSearchParams({email_address: data.get('email')});
      const name = data.get('first_name')?.trim();
      if (name) body.set('first_name', name);
      button.disabled = true;
      status.hidden = false;
      status.textContent = 'Invio…';
      try {
        const r = await fetch('https://app.kit.com/forms/' + id + '/subscriptions', {
          method:'POST', headers:{Accept:'application/json'}, body, redirect:'error'
        });
        const result = await r.json();
        if (r.ok && result.status === 'quarantined') {
          status.textContent = 'La richiesta è in verifica. L’iscrizione non è confermata.';
          return;
        }
        if (!r.ok || result.status !== 'success') throw new Error('Kit signup failed');
        status.textContent = isWaitlist ? 'Richiesta ricevuta per la lista d’attesa.' : 'Richiesta ricevuta. Controlla la posta per confermare.';
        form.querySelector('[name=email]').value = '';
      } catch {
        status.textContent = 'Non siamo riusciti a registrarti. Riprova tra poco.';
      } finally {
        button.disabled = false;
      }
    }, true);
  }
})();
