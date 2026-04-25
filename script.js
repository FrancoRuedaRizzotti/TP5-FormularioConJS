// Referencias DOM
const form = document.getElementById('formulario');
const formResult = document.getElementById('formResult');
const passwordInput = document.getElementById('password');
const passwordDisplay = document.getElementById('passwordDisplay');
const passwordDisplayContainer = document.querySelector('.password-display');
const togglePassBtn = document.querySelector('.toggle-pass');

// Campos
const fields = [
  { id: 'nombre', label: 'Nombre' },
  { id: 'apellido', label: 'Apellido' },
  { id: 'email', label: 'Email' },
  { id: 'fechaNacimiento', label: 'Fecha de Nacimiento' },
  { id: 'password', label: 'Contraseña' },
  { id: 'confirmPassword', label: 'Confirmar Contraseña' }
];

// Regex
const regexTexto = /^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$/;
const regexEmail = /^[A-Za-z0-9._%+-]+@ucasal\.edu\.ar$/i;

// Helpers UI
function setError(input, message) {
  if (!input) return;
  input.classList.add('is-invalid');
  input.classList.remove('is-valid');
  const feedback = document.getElementById('err-' + input.id) || input.nextElementSibling;
  if (feedback) feedback.textContent = message;
  input.setAttribute('aria-invalid', 'true');
}

function clearError(input) {
  if (!input) return;
  input.classList.remove('is-invalid');
  input.classList.add('is-valid');
  const feedback = document.getElementById('err-' + input.id) || input.nextElementSibling;
  if (feedback) feedback.textContent = '';
  input.removeAttribute('aria-invalid');
}

// Edad
function calcularEdad(fechaStr) {
  if (!fechaStr) return NaN;
  const hoy = new Date();
  const fn = new Date(fechaStr);
  let edad = hoy.getFullYear() - fn.getFullYear();
  const m = hoy.getMonth() - fn.getMonth();
  if (m < 0 || (m === 0 && hoy.getDate() < fn.getDate())) edad--;
  return edad;
}

// Validar campo
function validateField(id) {
  const input = document.getElementById(id);
  if (!input) return true;
  const value = input.value.trim();
  let valid = true;
  let message = '';

  if (value === '') {
    valid = false;
    message = 'Este campo es obligatorio.';
  } else {
    switch (id) {
      case 'nombre':
      case 'apellido':
        if (value.length < 4) {
          valid = false;
          message = 'Debe tener más de 3 caracteres.';
        } else if (!regexTexto.test(value)) {
          valid = false;
          message = 'Solo se permiten letras.';
        }
        break;

      case 'email':
        if (!regexEmail.test(value)) {
          valid = false;
          message = 'Ingrese un correo institucional UCASAL (usuario@ucasal.edu.ar).';
        }
        break;

      case 'fechaNacimiento': {
        const edad = calcularEdad(value);
        if (Number.isNaN(edad)) {
          valid = false;
          message = 'Fecha inválida.';
        } else if (edad <= 18) {
          valid = false;
          message = 'Debe ser mayor de 18 años.';
        } else if (edad >= 40) {
          valid = false;
          message = 'Debe ser menor de 40 años.';
        }
        break;
      }

      case 'password':
        if (value.length === 0) {
          valid = false;
          message = 'La contraseña es obligatoria.';
        }
        break;

      case 'confirmPassword': {
        const password = document.getElementById('password')?.value || '';
        if (value !== password) {
          valid = false;
          message = 'Las contraseñas no coinciden.';
        }
        break;
      }
    }
  }

  if (!valid) setError(input, message);
  else clearError(input);

  return valid;
}

// Mostrar asteriscos
function encryptPassword(password) {
  return '*'.repeat(password.length);
}

// Validar todo
function validateForm() {
  let allValid = true;
  for (let field of fields) {
    if (!validateField(field.id)) allValid = false;
  }
  return allValid;
}

// Limpiar
function clearForm() {
  form.reset();
  formResult.classList.add('d-none');
  formResult.textContent = '';
  fields.forEach(field => {
    const input = document.getElementById(field.id);
    if (!input) return;
    input.classList.remove('is-invalid', 'is-valid');
    const feedback = document.getElementById('err-' + field.id) || input.nextElementSibling;
    if (feedback) feedback.textContent = '';
  });
  passwordDisplay.textContent = '';
  if (passwordDisplayContainer) passwordDisplayContainer.classList.add('d-none');
}

// Mensajes
function showSuccess() {
  formResult.classList.remove('d-none', 'alert-danger');
  formResult.classList.add('alert', 'alert-success');
  formResult.textContent = '✓ Formulario enviado exitosamente. Los datos se procesaron correctamente.';
}

function showError(message) {
  formResult.classList.remove('d-none', 'alert-success');
  formResult.classList.add('alert', 'alert-danger');
  formResult.textContent = '✗ ' + message;
}

// Toggle mostrar/ocultar contraseña
if (togglePassBtn) {
  togglePassBtn.addEventListener('click', () => {
    const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
    passwordInput.setAttribute('type', type);
    togglePassBtn.querySelector('i').classList.toggle('bi-eye');
    togglePassBtn.querySelector('i').classList.toggle('bi-eye-slash');
  });
}

// Input password: mostrar asteriscos y revalidar confirm
if (passwordInput) {
  passwordInput.addEventListener('input', function() {
    if (this.value.length > 0) {
      passwordDisplay.textContent = encryptPassword(this.value);
      if (passwordDisplayContainer) passwordDisplayContainer.classList.remove('d-none');
    } else {
      if (passwordDisplayContainer) passwordDisplayContainer.classList.add('d-none');
      passwordDisplay.textContent = '';
    }
    const confirm = document.getElementById('confirmPassword');
    if (confirm && confirm.value.length > 0) validateField('confirmPassword');
  });
}

// Submit
form?.addEventListener('submit', function(event) {
  event.preventDefault();
  formResult.classList.add('d-none');

  if (validateForm()) {
    showSuccess();
    console.log('Datos del formulario:');
    console.log('Nombre:', document.getElementById('nombre')?.value || '');
    console.log('Apellido:', document.getElementById('apellido')?.value || '');
    console.log('Email:', document.getElementById('email')?.value || '');
    console.log('Fecha de Nacimiento:', document.getElementById('fechaNacimiento')?.value || '');
    console.log('Contraseña: [cifrada]');

    setTimeout(clearForm, 2000);
  } else {
    const firstInvalid = document.querySelector('.is-invalid');
    if (firstInvalid) firstInvalid.focus();
    showError('Por favor, corrija los errores en el formulario.');
  }
});

// Blur y validación en tiempo real
fields.forEach(field => {
  const input = document.getElementById(field.id);
  if (!input) return;
  input.addEventListener('blur', () => validateField(field.id));
});

const emailInput = document.getElementById('email');
if (emailInput) {
  emailInput.addEventListener('input', function() {
    if (this.value.length > 0) validateField('email');
  });
}

const confirmInput = document.getElementById('confirmPassword');
if (confirmInput) {
  confirmInput.addEventListener('input', function() {
    if (this.value.length > 0) validateField('confirmPassword');
  });
}
