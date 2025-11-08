
const tasks = [
  "[JEF] Arquivar - Analisar nova petição",
  "[JEF] Arquivar - Analisar conclusão aberta",
  "[JEF] Remessa para TR - Fechar expediente",
  "[JEF] Remessa para TR - Aguardar obrigação de fazer",
  "[JEF] RPv-PRC - Elaborar",
  "[JEF] Comunicação - Pendência na seleção das partes",
];

const taskContainer = document.getElementById("tasks");
const calendar = document.getElementById("calendar");
const today = new Date().toISOString().split("T")[0];
let data = JSON.parse(localStorage.getItem("done:" + today) || "{}");

function save() {
  localStorage.setItem("done:" + today, JSON.stringify(data));
  render();
}

function render() {
  taskContainer.innerHTML = "";
  tasks.forEach(task => {
    const div = document.createElement("div");
    div.className = "task" + (data[task] ? " done" : "");
    if (task.includes("!")) div.classList.add("urgent");
    div.textContent = task;
    div.onclick = () => {
      data[task] = !data[task];
      save();
    };
    div.ondblclick = () => {
      if (task.includes("[URGENTE]")) return;
      div.classList.toggle("urgent");
    };
    taskContainer.appendChild(div);
  });

  // Update calendar
  calendar.innerHTML = "";
  for (let i = 0; i < 30; i++) {
    const date = new Date(Date.now() - i * 86400000);
    const dateStr = date.toISOString().split("T")[0];
    const saved = JSON.parse(localStorage.getItem("done:" + dateStr) || "{}");
    const completed = Object.values(saved).filter(x => x).length;
    const total = tasks.length;
    const el = document.createElement("div");
    el.textContent = `${dateStr} (${completed}/${total})`;
    if (completed === total) el.classList.add("full");
    calendar.appendChild(el);
  }
}

document.getElementById("export-json").onclick = () => {
  const all = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k.startsWith("done:")) all[k] = JSON.parse(localStorage.getItem(k));
  }
  const blob = new Blob([JSON.stringify(all, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "historico-rotinas.json";
  a.click();
};

document.getElementById("import-json").onchange = e => {
  const file = e.target.files[0];
  const reader = new FileReader();
  reader.onload = evt => {
    const json = JSON.parse(evt.target.result);
    Object.entries(json).forEach(([k, v]) => {
      localStorage.setItem(k, JSON.stringify(v));
    });
    render();
  };
  reader.readAsText(file);
};

render();
