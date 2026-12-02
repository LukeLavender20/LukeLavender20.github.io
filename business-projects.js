"use strict";

(() => {
  const form = document.getElementById("brief-form");
  if (!form) return;

  const byId = (id) => document.getElementById(id);
  const lane = byId("project-lane");
  const controls = byId("tool-controls");
  const briefOutput = byId("brief-output");
  const briefText = byId("brief-text");
  const calculatorIds = ["minutes", "repetitions", "hourly-value", "reduction"];
  const calculatorInputs = calculatorIds.map(byId);
  const laneNames = {
    windows: "Windows / Microsoft 365",
    network: "Wi-Fi / network review",
    automation: "Workflow automation pilot",
    unsure: "Help me choose"
  };
  const answerNames = { yes: "Yes", no: "No", unsure: "Unsure", "": "Unanswered" };
  const checks = [
    { name: "ownership", label: "Account ownership is known", next: "Identify who owns and administers the business email, domain, and software accounts. Do not share credentials in a project brief." },
    { name: "mfa", label: "Multi-factor authentication is enabled", next: "Review multi-factor authentication for business email and administrator accounts with the authorized owner." },
    { name: "backup", label: "A backup restore has been tested", next: "Arrange a sample-file restore check before relying on the backup or making significant changes." },
    { name: "devices", label: "Devices, owners, and update status are listed", next: "Create a simple inventory of business devices, their owners, and update status." },
    { name: "network", label: "Connection symptoms and affected devices are known", next: "Record where connection problems occur, when they happen, and which devices or apps are affected." },
    { name: "workflow", label: "One repetitive task and its duration are understood", next: "Map one repetitive task and time a few real examples before choosing an automation." },
    { name: "approval", label: "A project approver is identified", next: "Identify who can approve the scope, access, budget, and work window." }
  ];
  let exampleActive = false;
  let generated = false;

  const formatNumber = (value, digits = 2) => new Intl.NumberFormat("en-US", { maximumFractionDigits: digits }).format(value);
  const formatMoney = (value) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
  const answerFor = (name) => form.querySelector('input[name="' + name + '"]:checked')?.value || "";

  function getAnswers() {
    return checks.map((check) => ({ ...check, answer: answerFor(check.name) }));
  }

  function updateReadiness() {
    const answers = getAnswers();
    const answered = answers.filter((item) => item.answer);
    const attention = answers.filter((item) => item.answer === "no" || item.answer === "unsure");
    const yes = answered.length - attention.length;
    byId("answer-count").textContent = answered.length + " of 7 answered";
    byId("answer-progress").value = answered.length;
    byId("answer-progress").textContent = answered.length + " of 7";
    const list = byId("readiness-actions");
    list.replaceChildren();
    list.hidden = attention.length === 0;
    if (answered.length === 0) {
      byId("readiness-summary").textContent = "Your next steps will appear here.";
      byId("readiness-detail").textContent = "Choose an answer to start. Unanswered questions stay marked as unanswered.";
      return;
    }
    byId("readiness-summary").textContent = attention.length ? attention.length + (attention.length === 1 ? " area to clarify." : " areas to clarify.") : "No concerns flagged in your answers so far.";
    byId("readiness-detail").textContent = yes + " answered yes; " + attention.length + " answered no or unsure; " + (7 - answered.length) + " unanswered. These are your own answers, not independently verified findings.";
    attention.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item.next;
      list.appendChild(li);
    });
  }

  function clearCalculatorValidity() {
    calculatorInputs.forEach((input) => input.setCustomValidity(""));
  }

  function readEstimate(showErrors = false, requireValues = false) {
    clearCalculatorValidity();
    const filled = calculatorInputs.filter((input) => input.value.trim() !== "");
    if (!filled.length && !requireValues) return null;
    const missing = calculatorInputs.find((input) => input.value.trim() === "");
    if (missing) {
      if (showErrors) {
        missing.setCustomValidity("Enter all four estimate values, or use Clear estimate to leave the estimate out of your brief.");
        missing.reportValidity();
      }
      return null;
    }
    const invalid = calculatorInputs.find((input) => !input.checkValidity() || !Number.isFinite(input.valueAsNumber));
    if (invalid) {
      if (showErrors) invalid.reportValidity();
      return null;
    }
    const [minutes, repetitions, hourlyValue, reduction] = calculatorInputs.map((input) => input.valueAsNumber);
    const weeklyHours = minutes * repetitions * reduction / 100 / 60;
    const monthlyValue = weeklyHours * hourlyValue * 52 / 12;
    return { minutes, repetitions, hourlyValue, reduction, weeklyHours, monthlyValue, example: exampleActive };
  }

  function showEstimate(estimate) {
    byId("weekly-hours").textContent = estimate ? formatNumber(estimate.weeklyHours) + " hours" : "—";
    byId("monthly-value").textContent = estimate ? formatMoney(estimate.monthlyValue) : "—";
    if (estimate) {
      byId("calculator-status").textContent = (estimate.example ? "Example assumptions only. " : "Based on your assumptions. ") + "The estimate describes potential capacity, not verified cash savings or revenue.";
    } else {
      byId("calculator-status").textContent = calculatorInputs.some((input) => input.value !== "") ? "Complete all four values within the allowed ranges to see an estimate." : "No estimate yet. All four values are needed for a calculation.";
    }
  }

  function markStale() {
    if (!generated) return;
    byId("brief-status").textContent = "Your answers changed. Build or export again to refresh the brief. Nothing has been submitted.";
    byId("export-status").textContent = "Answers have changed since this preview. Copy, download, or open an email draft to refresh it first.";
  }

  function buildBrief({ focus = false } = {}) {
    clearCalculatorValidity();
    if (!form.reportValidity()) return null;
    const estimate = readEstimate(true);
    if (calculatorInputs.some((input) => input.value !== "") && !estimate) return null;
    const answers = getAnswers();
    const attention = answers.filter((item) => item.answer === "no" || item.answer === "unsure");
    const goal = byId("project-goal").value.trim();
    const lines = [
      "PAFDS TECHNOLOGIES — PROJECT BRIEF",
      "Draft only. This page has not submitted a request or booked work.",
      "",
      "PROJECT",
      "Focus: " + laneNames[lane.value],
      "Preferred delivery: " + byId("work-mode").value,
      "Goal: " + (goal || "To be discussed"),
      "",
      "READINESS — SELF-REPORTED, NOT VERIFIED",
      ...answers.map((item) => "- " + item.label + ": " + answerNames[item.answer]),
      "",
      "AREAS TO CLARIFY",
      ...(attention.length ? attention.map((item) => "- " + item.next) : ["No concerns flagged by the answers supplied. Unanswered items still need review."]),
      "",
      "OPTIONAL TIME-VALUE ESTIMATE"
    ];
    if (estimate) {
      lines.push(
        estimate.example ? "Illustrative example assumptions, not measured business data." : "User-supplied assumptions, not independently measured.",
        "Minutes per repetition: " + formatNumber(estimate.minutes),
        "Repetitions per week: " + formatNumber(estimate.repetitions),
        "Hourly value: USD " + formatNumber(estimate.hourlyValue),
        "Assumed time reduction: " + formatNumber(estimate.reduction) + "%",
        "Potential weekly hours freed: " + formatNumber(estimate.weeklyHours),
        "Estimated monthly capacity value: " + formatMoney(estimate.monthlyValue),
        "Formula: minutes x repetitions x reduction / 100 / 60 = weekly hours; weekly hours x hourly value x 52 / 12 = monthly value.",
        "Assumes 52 similar weeks. Capacity value is not guaranteed cash savings or revenue. Software, implementation, review, upkeep, taxes, and time off are excluded. Test the assumptions in a pilot."
      );
    } else {
      lines.push("Not estimated.");
    }
    lines.push("", "NEXT CONVERSATION", "Confirm project fit, scope, deliverables, permissions, price, and a work window before accepting paid work.", "Remote work and Columbus-area visits are by arrangement. No availability is reserved.", "", "Contact: LukeLavender@PAFDS.tech", "Website: https://pafds.tech/#contact", "", "Do not include credentials, payment details, client records, or other confidential information in this brief.");
    const text = lines.join("\n");
    briefText.value = text;
    byId("email-brief").href = "mailto:LukeLavender@PAFDS.tech?subject=" + encodeURIComponent("Project inquiry: " + laneNames[lane.value]) + "&body=" + encodeURIComponent(text);
    briefOutput.hidden = false;
    generated = true;
    byId("brief-status").textContent = "Brief built in your browser. Nothing has been submitted.";
    byId("export-status").textContent = "Opening a draft does not send it. Review the contents and send from your own email app when ready.";
    if (focus) byId("output-title").focus();
    return text;
  }

  // Register the submit guard before enabling any controls. No form data is sent.
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    buildBrief({ focus: true });
  });

  form.addEventListener("input", (event) => {
    if (calculatorInputs.includes(event.target)) {
      exampleActive = false;
      clearCalculatorValidity();
      showEstimate(readEstimate());
    }
    updateReadiness();
    markStale();
  });
  form.addEventListener("change", () => {
    updateReadiness();
    markStale();
  });

  document.querySelectorAll(".project-choice").forEach((choice) => {
    choice.addEventListener("click", () => {
      lane.value = choice.dataset.lane;
      markStale();
      lane.focus({ preventScroll: true });
    });
  });

  byId("calculate").addEventListener("click", () => {
    showEstimate(readEstimate(true, true));
    markStale();
  });
  byId("example-values").addEventListener("click", () => {
    [15, 20, 35, 50].forEach((value, index) => { calculatorInputs[index].value = value; });
    exampleActive = true;
    showEstimate(readEstimate());
    markStale();
  });
  byId("clear-calculator").addEventListener("click", () => {
    calculatorInputs.forEach((input) => { input.value = ""; });
    exampleActive = false;
    clearCalculatorValidity();
    showEstimate(null);
    markStale();
  });

  byId("copy-brief").addEventListener("click", async () => {
    const text = buildBrief();
    if (!text) return;
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(text);
      byId("export-status").textContent = "Brief copied. Nothing has been submitted.";
    } catch (_) {
      briefText.focus();
      briefText.select();
      byId("export-status").textContent = "Automatic copying is unavailable. The brief is selected; use your device's Copy command, or download the text file.";
    }
  });

  byId("download-brief").addEventListener("click", () => {
    const text = buildBrief();
    if (!text) return;
    const file = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "PAFDS_Project_Brief.txt";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    byId("export-status").textContent = "Text-file download requested. Check your browser's downloads. Nothing has been submitted.";
  });

  byId("email-brief").addEventListener("click", (event) => {
    if (!buildBrief()) {
      event.preventDefault();
      return;
    }
    byId("export-status").textContent = "Your email app is being asked to open a draft. This page has not sent it. If no draft opens, copy the brief and email LukeLavender@PAFDS.tech yourself.";
  });

  byId("reset-tool").addEventListener("click", () => {
    form.reset();
    exampleActive = false;
    generated = false;
    briefText.value = "";
    briefOutput.hidden = true;
    byId("email-brief").href = "mailto:LukeLavender@PAFDS.tech";
    clearCalculatorValidity();
    showEstimate(null);
    updateReadiness();
    byId("brief-status").textContent = "Tool reset. Nothing has been submitted. Previously downloaded or copied briefs are unchanged.";
    lane.focus();
  });

  controls.disabled = false;
  updateReadiness();
  showEstimate(null);
})();
