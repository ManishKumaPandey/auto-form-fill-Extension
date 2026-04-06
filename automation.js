function autoSubmit() {
  const btn = document.querySelector(
    'button[type="submit"], input[type="submit"]'
  );

  if (btn) {
    console.log("Auto submitting...");
    btn.click();
  }
}