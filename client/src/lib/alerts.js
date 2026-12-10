import Swal from 'sweetalert2';

// SweetAlert2 themed with the brand palette (admin panel).
const base = Swal.mixin({
  buttonsStyling: false,
  customClass: {
    popup: 'swal-cuncuna',
    confirmButton: 'swal-btn swal-btn--confirm',
    cancelButton: 'swal-btn swal-btn--cancel',
    title: 'swal-title',
  },
  reverseButtons: true,
});

export function confirmDelete({ title = '¿Eliminar?', text = 'Esta acción no se puede deshacer.', confirmText = 'Sí, eliminar' } = {}) {
  return base
    .fire({ title, text, icon: 'warning', showCancelButton: true, confirmButtonText: confirmText, cancelButtonText: 'Cancelar', focusCancel: true })
    .then((r) => r.isConfirmed);
}

const toast = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 2600,
  timerProgressBar: true,
  customClass: { popup: 'swal-cuncuna swal-toast' },
});

export const toastSuccess = (title) => toast.fire({ icon: 'success', title });
export const toastError = (title) => toast.fire({ icon: 'error', title, timer: 4500 });

export function alertError(title, text) {
  return base.fire({ icon: 'error', title, text, confirmButtonText: 'Entendido' });
}

export function alertInfo(title, text) {
  return base.fire({ icon: 'info', title, text, confirmButtonText: 'Entendido' });
}

/** Extracts a readable message from an axios error. */
export function errorMessage(err, fallback = 'Algo salió mal') {
  const data = err?.response?.data;
  if (data?.errors?.length) return data.errors.map((e) => e.message).join(' · ');
  return data?.message || data?.error?.message || err?.message || fallback;
}
