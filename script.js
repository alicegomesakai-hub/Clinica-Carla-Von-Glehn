const header = document.querySelector('.site-header');
const menuToggle = document.querySelector('.menu-toggle');
const mobileMenu = document.querySelector('.mobile-menu');
const modal = document.querySelector('.booking-modal');
const form = document.getElementById('booking-form');
const steps = [...document.querySelectorAll('.booking-step')];
const stepNumber = document.getElementById('step-number');
const progress = document.querySelector('.progress-track span');
const backButton = document.getElementById('booking-back');
const nextButton = document.getElementById('booking-next');
let currentStep = 1;

window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 12);
});

menuToggle.addEventListener('click', () => {
  const isOpen = mobileMenu.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
});

mobileMenu.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    mobileMenu.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  });
});

const treatmentOptions = [...document.querySelectorAll('.treatment-option')];
const treatmentShowcase = document.querySelector('.treatment-showcase');
const spotlightImage = document.querySelector('.spotlight-image');
const spotlightCategory = document.querySelector('.spotlight-category');
const spotlightIndex = document.querySelector('.spotlight-index');
const spotlightTitle = document.querySelector('.spotlight-title');
const spotlightDescription = document.querySelector('.spotlight-description');
const spotlightDuration = document.querySelector('.duration-value');
const spotlightBooking = document.querySelector('.spotlight-booking');

function selectTreatment(option) {
  treatmentOptions.forEach((item) => {
    const active = item === option;
    item.classList.toggle('active', active);
    item.setAttribute('aria-pressed', String(active));
  });

  treatmentShowcase.classList.add('changing');
  spotlightImage.src = option.dataset.image;
  spotlightImage.alt = option.dataset.alt;
  spotlightCategory.textContent = option.dataset.category === 'facial' ? 'Facial' : 'Corporal';
  spotlightTitle.textContent = option.dataset.treatment;
  spotlightDescription.textContent = option.dataset.description;
  spotlightDuration.textContent = option.dataset.duration;
  spotlightBooking.dataset.service = option.dataset.treatment;

  const visibleOptions = treatmentOptions.filter((item) => !item.hidden);
  const index = visibleOptions.indexOf(option) + 1;
  spotlightIndex.innerHTML = `${String(index).padStart(2, '0')} <i></i> ${String(visibleOptions.length).padStart(2, '0')}`;
  window.setTimeout(() => treatmentShowcase.classList.remove('changing'), 280);
}

treatmentOptions.forEach((option) => {
  option.addEventListener('click', () => selectTreatment(option));
});

document.querySelectorAll('[data-filter]').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('[data-filter]').forEach((item) => {
      const active = item === button;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    const filter = button.dataset.filter;
    treatmentOptions.forEach((option) => {
      option.hidden = filter !== 'todos' && option.dataset.category !== filter;
    });
    const activeOption = treatmentOptions.find((option) => option.classList.contains('active') && !option.hidden);
    if (!activeOption) selectTreatment(treatmentOptions.find((option) => !option.hidden));
  });
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));

function openBooking(service) {
  if (service) {
    const radio = form.querySelector(`input[name="service"][value="${CSS.escape(service)}"]`);
    if (radio) radio.checked = true;
  }
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
  currentStep = 1;
  showStep();
  setTimeout(() => modal.querySelector('.modal-close').focus(), 50);
}

function closeBooking() {
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-open');
}

document.querySelectorAll('[data-open-booking]').forEach((button) => {
  button.addEventListener('click', () => openBooking());
});
document.querySelectorAll('[data-close-booking]').forEach((button) => {
  button.addEventListener('click', closeBooking);
});
document.querySelectorAll('[data-service]').forEach((button) => {
  button.addEventListener('click', () => openBooking(button.dataset.service));
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && modal.classList.contains('open')) closeBooking();
});

function showStep() {
  steps.forEach((step) => step.classList.toggle('active', Number(step.dataset.step) === currentStep));
  stepNumber.textContent = currentStep;
  progress.style.width = `${currentStep * 20}%`;
  backButton.disabled = currentStep === 1;
  nextButton.textContent = currentStep === 5 ? 'Confirmar agendamento' : 'Continuar';
  modal.querySelector('.booking-panel').scrollTop = 0;
}

function validateStep() {
  if (currentStep === 1 && !form.querySelector('input[name="service"]:checked')) {
    alert('Escolha um tratamento para continuar.');
    return false;
  }
  if (currentStep === 2 && !form.querySelector('input[name="professional"]:checked')) {
    alert('Escolha um profissional ou a opção sem preferência.');
    return false;
  }
  if (currentStep === 3) {
    if (!document.querySelector('.date-option.selected') || !document.querySelector('.time-option.selected')) {
      alert('Escolha uma data e um horário.');
      return false;
    }
  }
  if (currentStep === 4) {
    const name = form.elements.name;
    const phone = form.elements.phone;
    const consent = form.elements.consent;
    if (!name.value.trim() || !phone.value.trim()) {
      alert('Preencha seu nome e telefone.');
      return false;
    }
    if (!consent.checked) {
      alert('É necessário concordar com a política de privacidade.');
      return false;
    }
  }
  return true;
}

backButton.addEventListener('click', () => {
  if (currentStep > 1) {
    currentStep -= 1;
    showStep();
  }
});

nextButton.addEventListener('click', () => {
  if (!validateStep()) return;
  if (currentStep < 5) {
    currentStep += 1;
    if (currentStep === 5) updateSummary();
    showStep();
  } else {
    submitAppointment();
  }
});

async function submitAppointment() {
  if (!window.SUPABASE_CONFIG?.url || !window.SUPABASE_CONFIG?.publishableKey) {
    alert('O Supabase ainda não está configurado neste site.');
    return;
  }

  const data = new FormData(form);
  const date = document.querySelector('.date-option.selected');
  const time = document.querySelector('.time-option.selected');
  const payload = {
    client_name: data.get('name').trim(),
    phone: data.get('phone').trim(),
    email: data.get('email')?.trim() || null,
    service: data.get('service'),
    professional: data.get('professional'),
    appointment_date: date?.dataset.iso,
    appointment_time: `${time?.textContent}:00`,
    notes: data.get('notes')?.trim() || null,
    consent_given: true,
    status: 'pending',
    origin: 'site'
  };

  nextButton.textContent = 'Confirmando...';
  nextButton.disabled = true;

  try {
    const response = await fetch(`${window.SUPABASE_CONFIG.url}/rest/v1/appointments`, {
      method: 'POST',
      headers: {
        apikey: window.SUPABASE_CONFIG.publishableKey,
        Authorization: `Bearer ${window.SUPABASE_CONFIG.publishableKey}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const error = await response.json().catch(() => null);
      throw new Error(error?.message || `Erro HTTP ${response.status}`);
    }

    nextButton.textContent = 'Agendamento solicitado';
    setTimeout(closeBooking, 900);
  } catch (error) {
    console.error('Falha ao salvar agendamento:', error);
    nextButton.disabled = false;
    nextButton.textContent = 'Tentar novamente';
    alert('Não foi possível enviar o agendamento. Verifique sua conexão e tente novamente.');
  }
}

function updateSummary() {
  const data = new FormData(form);
  const date = document.querySelector('.date-option.selected');
  const time = document.querySelector('.time-option.selected');
  document.getElementById('booking-summary').innerHTML = `
    <p>Tratamento<strong>${data.get('service')}</strong></p>
    <p>Profissional<strong>${data.get('professional')}</strong></p>
    <p>Data<strong>${date ? date.dataset.full : ''}</strong></p>
    <p>Horário<strong>${time ? time.textContent : ''}</strong></p>
    <p>Cliente<strong>${data.get('name')}</strong></p>
    <p>Contato<strong>${data.get('phone')}</strong></p>
  `;
}

function createDates() {
  const container = document.getElementById('date-options');
  const names = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const today = new Date();
  for (let i = 1; i <= 5; i += 1) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'date-option';
    button.dataset.iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    button.dataset.full = date.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' });
    button.innerHTML = `<span>${names[date.getDay()]}</span><strong>${date.getDate()}</strong>`;
    button.addEventListener('click', () => {
      document.querySelectorAll('.date-option').forEach((item) => item.classList.remove('selected'));
      button.classList.add('selected');
    });
    container.appendChild(button);
  }
}

function createTimes() {
  const container = document.getElementById('time-options');
  ['09:00', '10:30', '11:30', '14:00', '15:30', '16:30', '17:30', '18:30'].forEach((time) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'time-option';
    button.textContent = time;
    button.addEventListener('click', () => {
      document.querySelectorAll('.time-option').forEach((item) => item.classList.remove('selected'));
      button.classList.add('selected');
    });
    container.appendChild(button);
  });
}

createDates();
createTimes();
