// register.js — Registration page logic

let otpVerified = false;

// ── Show message in the msgBox ────────────────
function showMsg(text, type = 'error') {
  const box = document.getElementById('msgBox');
  box.textContent = text;
  box.className   = 'msg-box ' + (type === 'success' ? 'msg-success' : 'msg-error');
  box.style.display = text ? 'block' : 'none';
}

// ── Toggle password visibility ────────────────
function togglePw() {
  const pw     = document.getElementById('password');
  const toggle = document.querySelector('.pw-toggle');
  if (pw.type === 'password') {
    pw.type      = 'text';
    toggle.textContent = '🐵';
  } else {
    pw.type      = 'password';
    toggle.textContent = '🙈';
  }
}

// ── Send OTP ──────────────────────────────────
async function sendOTP() {
  const email  = document.getElementById('email').value.trim();
  const btn    = document.getElementById('otpBtn');

  if (!email) { showMsg('Please enter your email address first.'); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showMsg('Please enter a valid email address.');
    return;
  }

  btn.disabled    = true;
  btn.textContent = 'Sending…';
  showMsg('');

  try {
    await Auth.sendOtp(email);
    showMsg('OTP sent to ' + email + '. Please check your inbox.', 'success');
    otpVerified = false;

    // Countdown timer on button
    let secs = 60;
    const timer = setInterval(() => {
      btn.textContent = 'Resend (' + secs + 's)';
      secs--;
      if (secs < 0) {
        clearInterval(timer);
        btn.disabled    = false;
        btn.textContent = 'Resend OTP';
      }
    }, 1000);

  } catch (err) {
    showMsg(err.message || 'Failed to send OTP. Please try again.');
    btn.disabled    = false;
    btn.textContent = 'Send OTP';
  }
}

// ── Verify OTP on blur ────────────────────────
document.getElementById('otp').addEventListener('blur', async function () {
  const email = document.getElementById('email').value.trim();
  const otp   = this.value.trim();
  if (!otp || otp.length < 6 || !email) return;

  try {
    await Auth.verifyOtp(email, otp);
    otpVerified = true;
    showMsg('✅ Email verified successfully!', 'success');
  } catch (err) {
    otpVerified = false;
    showMsg(err.message || 'Invalid OTP. Please try again.');
  }
});

// ── Register Form Submit ───────────────────────
document.getElementById('registerForm').addEventListener('submit', async function (e) {
  e.preventDefault();

  const name     = document.getElementById('name').value.trim();
  const email    = document.getElementById('email').value.trim();
  const mobile   = document.getElementById('mobile').value.trim();
  const otp      = document.getElementById('otp').value.trim();
  const password = document.getElementById('password').value;

  // Basic client-side validation
  if (!name || name.length < 3) {
    showMsg('Full name must be at least 3 characters.'); return;
  }
  if (!email) { showMsg('Email address is required.'); return; }
  if (!/^\d{10}$/.test(mobile)) {
    showMsg('Mobile number must be exactly 10 digits.'); return;
  }
  if (!otp || otp.length < 6) {
    showMsg('Please enter the 6-digit OTP sent to your email.'); return;
  }
  if (!otpVerified) {
    // Try verifying now if user skipped the blur event
    try {
      await Auth.verifyOtp(email, otp);
      otpVerified = true;
    } catch (err) {
      showMsg(err.message || 'OTP verification failed. Please check the OTP and retry.');
      return;
    }
  }
  if (password.length < 6) {
    showMsg('Password must be at least 6 characters.'); return;
  }

  // Show loading state
  const btn     = document.getElementById('regBtn');
  const btnText = document.getElementById('regBtnText');
  const spinner = document.getElementById('spinner');
  btn.disabled       = true;
  btnText.textContent = 'Creating account…';
  spinner.style.display = 'inline-block';
  showMsg('');

  try {
    await Auth.register({ name, email, phoneNumber: mobile, password });
    showMsg(
      '🎉 Registration successful! Your account is pending admin approval. ' +
      'You will be notified via email once approved.',
      'success'
    );
    // Disable the form after successful registration
    document.getElementById('registerForm').querySelectorAll('input, button')
      .forEach(el => el.disabled = true);
    setTimeout(() => { window.location.href = 'login.html'; }, 4000);

  } catch (err) {
    showMsg(err.message || 'Registration failed. Please try again.');
    btn.disabled       = false;
    btnText.textContent = 'Create Account 🙏';
    spinner.style.display = 'none';
  }
});