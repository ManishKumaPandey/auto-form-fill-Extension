
// document.addEventListener("DOMContentLoaded", () => {

//   const saveBtn = document.getElementById("saveBtn");
//   const fillBtn = document.getElementById("autofillBtn");

//   // 🔹 SAVE DATA
//   saveBtn.addEventListener("click", () => {

//     const fullName = document.getElementById("fullName").value;
//     const email = document.getElementById("email").value;
//     const password = document.getElementById("password").value;
//     const message = document.getElementById("textArea").value;

//     const formData = {
//       fullName,
//       email,
//       password,
//       message
//     };

//     chrome.storage.local.set({ formData }, () => {
//       console.log("Data saved:", formData);
//     });

//   });

//   fillBtn.addEventListener("click", async () => {

//   chrome.storage.local.get("formData", async (result) => {

//     const data = result.formData;

//     if (!data) {
//       console.log("No data found");
//       return;
//     }

//     const [tab] = await chrome.tabs.query({
//       active: true,
//       currentWindow: true
//     });

//     chrome.scripting.executeScript({
//       target: { tabId: tab.id },
//       func: (data) => {

//         // FULL NAME
//         const textInput = document.querySelector("#my-text-id");
//         if (textInput) textInput.value = data.fullName;

//         // EMAIL
//         const emailInput = document.querySelector('[name="my-email"]');
//         if (emailInput) emailInput.value = data.email;

//         // PASSWORD
//         const passwordInput = document.querySelector('[name="my-password"]');
//         if (passwordInput) passwordInput.value = data.password;

//         // TEXTAREA
//         const textArea = document.querySelector('[name="my-textarea"]');
//         if (textArea) textArea.value = data.message;

//         console.log("Form filled dynamically 🚀");

//       },
//       args: [data]
//     });

//   });

// });

// });

// popup.js

// --- UI references ---
const profileNameInput = document.getElementById('profileName');
const emailInput       = document.getElementById('fieldEmail');
const nameInput        = document.getElementById('fieldName');
const phoneInput       = document.getElementById('fieldPhone');
const profileSelect    = document.getElementById('profileSelect');
const saveBtn          = document.getElementById('saveBtn');
const fillBtn          = document.getElementById('fillBtn');
const deleteBtn        = document.getElementById('deleteBtn');
const statusDiv        = document.getElementById('status');

// --- Show a temporary status message ---
function showStatus(msg, isError = false) {
  statusDiv.textContent = msg;
  statusDiv.style.color = isError ? 'red' : 'green';
  setTimeout(() => { statusDiv.textContent = ''; }, 2500);
}

// --- Rebuild the <select> dropdown from storage ---
async function refreshDropdown() {
  const all = await ProfileManager.getAll();
  const names = Object.keys(all);

  profileSelect.innerHTML = '<option value="">— select a profile —</option>';
  names.forEach(name => {
    const opt = document.createElement('option');
    opt.value = name;
    opt.textContent = name;
    profileSelect.appendChild(opt);
  });
}

// --- Save button ---
saveBtn.addEventListener('click', async () => {
  const name = profileNameInput.value.trim();
  if (!name) return showStatus('Enter a profile name first.', true);

  const data = {
    email: emailInput.value.trim(),
    name:  nameInput.value.trim(),
    phone: phoneInput.value.trim(),
  };

  // Warn if all fields are empty
  if (!data.email && !data.name && !data.phone) {
    return showStatus('Fill in at least one field.', true);
  }

  await ProfileManager.save(name, data);
  await refreshDropdown();
  profileSelect.value = name; // auto-select the just-saved profile
  showStatus(`Profile "${name}" saved!`);
});

// --- Fill button: sends data to content.js via message passing ---
fillBtn.addEventListener('click', async () => {
  const name = profileSelect.value;
  if (!name) return showStatus('Select a profile first.', true);

  const data = await ProfileManager.load(name);
  if (!data) return showStatus('Profile not found.', true);

  // Get the currently active tab
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  try {
    const response = await chrome.tabs.sendMessage(tab.id, {
      action: 'fillForm',
      data: data
    });

    if (response?.success) {
      showStatus('Form filled!');
    } else {
      showStatus('Fill ran but got no response.', true);
    }
  } catch (err) {
    // This usually means content.js isn't injected on this tab
    showStatus('Cannot fill this page. Try refreshing it.', true);
  }
});

// --- Delete button ---
deleteBtn.addEventListener('click', async () => {
  const name = profileSelect.value;
  if (!name) return showStatus('Select a profile to delete.', true);

  const confirmed = confirm(`Delete profile "${name}"?`);
  if (!confirmed) return;

  await ProfileManager.delete(name);
  await refreshDropdown();
  showStatus(`Profile "${name}" deleted.`);
});

// --- When a profile is selected in the dropdown, load its values into the inputs ---
profileSelect.addEventListener('change', async () => {
  const name = profileSelect.value;
  if (!name) return;

  const data = await ProfileManager.load(name);
  if (!data) return;

  profileNameInput.value = name;
  emailInput.value  = data.email ?? '';
  nameInput.value   = data.name  ?? '';
  phoneInput.value  = data.phone ?? '';
});

// --- On popup open, populate the dropdown ---
refreshDropdown();