document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('registrationForm');
  const ageSelect = document.getElementById('age');
  const photoInput = document.getElementById('photo');
  const photoDropZone = document.getElementById('photoDropZone');
  const uploadPlaceholder = document.getElementById('uploadPlaceholder');
  const photoPreview = document.getElementById('photoPreview');
  const removePhotoBtn = document.getElementById('removePhotoBtn');
  const submitBtn = document.getElementById('submitBtn');
  const submitLoader = document.getElementById('submitLoader');
  const successModal = document.getElementById('successModal');
  const closeModalBtn = document.getElementById('closeModalBtn');

  // Slip elements
  const slipId = document.getElementById('slipId');
  const slipName = document.getElementById('slipName');
  const slipAge = document.getElementById('slipAge');
  const slipGender = document.getElementById('slipGender');
  const slipFather = document.getElementById('slipFather');
  const slipContact = document.getElementById('slipContact');
  const slipSignature = document.getElementById('slipSignature');
  const slipPhoto = document.getElementById('slipPhoto');
  const slipNoPhoto = document.getElementById('slipNoPhoto');

  // Maximum photo file size: 5MB
  const MAX_FILE_SIZE = 5 * 1024 * 1024;

  // 1. Populate Age Dropdown (4 to 30)
  for (let i = 4; i <= 30; i++) {
    const option = document.createElement('option');
    option.value = i;
    option.textContent = i;
    ageSelect.appendChild(option);
  }

  // 2. File Upload & Preview Handler
  function handlePhotoFile(file) {
    const errorEl = document.getElementById('photoError');
    errorEl.textContent = ''; // Reset error

    if (!file) return;

    // Check if it is an image
    if (!file.type.startsWith('image/')) {
      errorEl.textContent = 'Only image files are allowed!';
      resetPhotoUpload();
      return;
    }

    // Check file size (max 5MB)
    if (file.size > MAX_FILE_SIZE) {
      errorEl.textContent = 'Photo size cannot exceed 5MB.';
      resetPhotoUpload();
      return;
    }

    // Show preview
    const reader = new FileReader();
    reader.onload = (e) => {
      photoPreview.src = e.target.result;
      photoPreview.classList.remove('hidden');
      uploadPlaceholder.classList.add('hidden');
      removePhotoBtn.classList.remove('hidden');
    };
    reader.readAsDataURL(file);
  }

  function resetPhotoUpload() {
    photoInput.value = '';
    photoPreview.src = '';
    photoPreview.classList.add('hidden');
    uploadPlaceholder.classList.remove('hidden');
    removePhotoBtn.classList.add('hidden');
  }

  // File Input Change Listener
  photoInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    handlePhotoFile(file);
  });

  // Drag and Drop Listeners
  ['dragenter', 'dragover'].forEach(eventName => {
    photoDropZone.addEventListener(eventName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      photoDropZone.classList.add('dragover');
    }, false);
  });

  ['dragleave', 'drop'].forEach(eventName => {
    photoDropZone.addEventListener(eventName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      photoDropZone.classList.remove('dragover');
    }, false);
  });

  photoDropZone.addEventListener('drop', (e) => {
    const dt = e.dataTransfer;
    const file = dt.files[0];
    
    // Assign file to file input
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(file);
    photoInput.files = dataTransfer.files;

    handlePhotoFile(file);
  });

  // Remove Photo Click Handler
  removePhotoBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    resetPhotoUpload();
    document.getElementById('photoError').textContent = '';
  });

  // 3. Form Validation Configuration and Setup
  const fieldsList = [
    { id: 'name', errorId: 'nameError', name: 'Name', required: true },
    { id: 'age', errorId: 'ageError', name: 'Age', required: true },
    { id: 'gender', errorId: 'genderError', name: 'Gender', required: true },
    { id: 'address', errorId: 'addressError', name: 'Address', required: true },
    { id: 'fatherName', errorId: 'fatherNameError', name: "Father's Name", required: true },
    { id: 'motherName', errorId: 'motherNameError', name: "Mother's Name", required: true },
    { id: 'contactNumber', errorId: 'contactNumberError', name: 'Contact Number', required: true, isPhone: true },
    { id: 'parentSignature', errorId: 'parentSignatureError', name: "Parent's Signature", required: true },
    { id: 'emergencyContact', errorId: 'emergencyContactError', name: 'Emergency Contact Number', required: false, isPhone: true }
  ];

  function validateField(fieldId) {
    const field = fieldsList.find(f => f.id === fieldId);
    if (!field) return true;

    const input = document.getElementById(field.id);
    const errorMsg = document.getElementById(field.errorId);
    if (!input || !errorMsg) return true;

    const val = input.value ? input.value.toString().trim() : '';

    // Check required
    if (field.required && !val) {
      errorMsg.textContent = `${field.name} is required.`;
      return false;
    }

    // Check phone format
    if (field.isPhone && val) {
      const phoneRegex = /^[+]?[0-9\s-]{7,15}$/;
      if (!phoneRegex.test(val)) {
        if (field.id === 'emergencyContact') {
          errorMsg.textContent = 'Please enter a valid emergency contact number.';
        } else {
          errorMsg.textContent = 'Please enter a valid contact number.';
        }
        return false;
      }
    }

    // Clear error if valid
    errorMsg.textContent = '';
    return true;
  }

  // Set up live validation event listeners
  fieldsList.forEach(field => {
    const input = document.getElementById(field.id);
    if (input) {
      const eventName = input.tagName === 'SELECT' ? 'change' : 'input';
      input.addEventListener(eventName, () => {
        validateField(field.id);
      });
    }
  });

  function validateForm() {
    let isValid = true;
    fieldsList.forEach(field => {
      if (!validateField(field.id)) {
        isValid = false;
      }
    });
    return isValid;
  }

  // 4. Form Submit
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      // Scroll to first error
      const firstError = document.querySelector('.error-msg:not(:empty)');
      if (firstError) {
        firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    // Show loading state
    submitBtn.disabled = true;
    submitLoader.classList.remove('hidden');

    const formData = new FormData(form);

    try {
      const response = await fetch('/api/register', {
        method: 'POST',
        body: formData
      });

      const result = await response.json();

      if (response.ok && result.success) {
        showSuccessModal(result.data);
        form.reset();
        resetPhotoUpload();
      } else {
        // Handle server-side errors
        alert(result.message || 'Registration failed. Please check validation requirements.');
        if (result.errors) {
          console.error('Server validation errors:', result.errors);
        }
      }
    } catch (error) {
      console.error('Submission error:', error);
      alert('Failed to submit form. Please check if your backend server and MongoDB database are running.');
    } finally {
      // Hide loading state
      submitBtn.disabled = false;
      submitLoader.classList.add('hidden');
    }
  });

  // 5. Success Modal Functions
  function showSuccessModal(data) {
    slipId.textContent = data._id ? data._id.substring(data._id.length - 8).toUpperCase() : 'N/A';
    slipName.textContent = data.name;
    slipAge.textContent = `${data.age} Years`;
    slipGender.textContent = data.gender;
    slipFather.textContent = data.fatherName;
    slipContact.textContent = data.contactNumber;
    slipSignature.textContent = data.parentSignature || '';

    if (data.photoUrl) {
      slipPhoto.src = data.photoUrl;
      slipPhoto.classList.remove('hidden');
      slipNoPhoto.classList.add('hidden');
    } else {
      slipPhoto.classList.add('hidden');
      slipNoPhoto.classList.remove('hidden');
    }

    successModal.classList.remove('hidden');
  }

  closeModalBtn.addEventListener('click', () => {
    successModal.classList.add('hidden');
  });

  // Close modal when clicking outside content
  window.addEventListener('click', (e) => {
    if (e.target === successModal) {
      successModal.classList.add('hidden');
    }
  });
});
