const signup = !!document.getElementById('signup-form');
const prefix = signup ? 'signup' : 'login';
const form = document.getElementById(prefix + '-form');
const status = document.getElementById('account-status');
const button = form.querySelector('button[type=submit]');
const message = document.getElementById(prefix + '-error');
document.documentElement.classList.toggle('dark',
  (localStorage.getItem('theme') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark');

async function start() {
  if (!__AUTH_ENABLED__) {
    status.textContent = 'Accounts are unavailable in this public demo. No sign-in is required.';
    const link = document.createElement('a');
    link.href = '/dashboard.html';
    link.className = 'block mt-5 rounded-lg bg-green-700 text-white p-3 font-semibold';
    link.textContent = 'Open demo dashboard';
    status.append(link);
    return;
  }
  const { auth } = await import('/js/firebase.js');
  const { signInWithEmailAndPassword, createUserWithEmailAndPassword } = await import('firebase/auth');
  await auth.authStateReady();
  if (auth.currentUser) return location.replace('/dashboard.html');
  const submit = signup ? createUserWithEmailAndPassword : signInWithEmailAndPassword;
  form.onsubmit = async event => {
    event.preventDefault();
    if (button.disabled) return;
    button.disabled = true;
    const label = button.textContent;
    button.textContent = signup ? 'Creating account…' : 'Signing in…';
    message.classList.add('hidden');
    try {
      await submit(auth, form.querySelector('[type=email]').value.trim(),
        form.querySelector('[type=password]').value);
      location.replace('/dashboard.html');
    } catch (error) {
      const messages = {
        'auth/operation-not-allowed': 'Email and password sign-in is disabled for this project.',
        'auth/network-request-failed': 'Connection failed. Check your network and try again.',
        'auth/too-many-requests': 'Too many attempts. Try again later.',
        'auth/invalid-credential': 'Check your email and password.',
        'auth/wrong-password': 'Check your email and password.',
        'auth/user-not-found': 'Check your email and password.',
        'auth/email-already-in-use': 'Try signing in with this email instead.',
        'auth/weak-password': 'Choose a stronger password.',
        'auth/invalid-email': 'Enter a valid email address.'
      };
      message.textContent = messages[error.code] || 'Account service unavailable. Please try again later.';
      message.classList.remove('hidden');
      button.disabled = false;
      button.textContent = label;
    }
  };
  status.hidden = true;
  document.getElementById('account-fields').hidden = false;
}
start().catch(() => {
  status.textContent = 'Account service could not start. Reload or contact the site owner.';
});
