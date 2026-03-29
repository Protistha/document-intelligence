let endpoint = "";
let apiKey = "";

function connect() {
  endpoint = document.getElementById("endpoint").value;
  apiKey = document.getElementById("apiKey").value;

  const status = document.getElementById("status");

  if (endpoint && apiKey) {
    status.textContent = "✔ Connected";
    status.className = "status success";
  } else {
    status.textContent = "❌ Please enter credentials";
    status.className = "status error";
  }
}

async function analyzeDocument() {
  const fileInput = document.getElementById("fileInput");
  const loader = document.getElementById("loader");
  const resultDiv = document.getElementById("result");

  if (!fileInput.files.length) {
    alert("Please upload a file");
    return;
  }

  if (!endpoint || !apiKey) {
    alert("Please connect first");
    return;
  }

  const file = fileInput.files[0];

  loader.style.display = "block";
  resultDiv.textContent = "";

  try {
    const response = await fetch(`${endpoint}/formrecognizer/documentModels/prebuilt-document:analyze?api-version=2023-07-31`, {
      method: "POST",
      headers: {
        "Content-Type": "application/octet-stream",
        "Ocp-Apim-Subscription-Key": apiKey
      },
      body: file
    });

    const operationLocation = response.headers.get("operation-location");

    // Polling
    let result;
    while (true) {
      const res = await fetch(operationLocation, {
        headers: { "Ocp-Apim-Subscription-Key": apiKey }
      });
      result = await res.json();

      if (result.status === "succeeded") break;
      await new Promise(r => setTimeout(r, 1500));
    }

    const content = result.analyzeResult.content;
    resultDiv.textContent = content;

  } catch (error) {
    resultDiv.textContent = "Error: " + error.message;
  }

  loader.style.display = "none";
}

function copyText() {
  const text = document.getElementById("result").innerText;
  navigator.clipboard.writeText(text);
  alert("Copied!");
}

/* DRAG & DROP */
const dropArea = document.getElementById("dropArea");

dropArea.addEventListener("dragover", e => {
  e.preventDefault();
  dropArea.style.borderColor = "#06b6d4";
});

dropArea.addEventListener("dragleave", () => {
  dropArea.style.borderColor = "rgba(255,255,255,0.3)";
});

dropArea.addEventListener("drop", e => {
  e.preventDefault();
  document.getElementById("fileInput").files = e.dataTransfer.files;
});