document.addEventListener("DOMContentLoaded", async () => {
  const scanButton = document.getElementById("scan-btn");
  const grid = document.getElementById("project-grid");

  // ✅ Window control buttons
  document.getElementById("minimize-btn")?.addEventListener("click", () => {
    window.electronAPI.minimize();
  });

  document.getElementById("maximize-btn")?.addEventListener("click", () => {
    window.electronAPI.maximize();
  });

  document.getElementById("close-btn")?.addEventListener("click", () => {
    window.electronAPI.close();
  });

  const saved = await window.electronAPI.loadSavedProjects();
  renderProjects(saved);

  scanButton.addEventListener("click", async () => {
    const folder = await window.electronAPI.selectFolder();
    if (folder) {
      const projects = await window.electronAPI.scanProjects(folder);
      renderProjects(projects);
    }
  });

  function renderProjects(projects) {
    grid.innerHTML = "";
    projects.forEach((project) => {
      const card = document.createElement("div");
      card.className =
        "bg-white rounded-lg shadow p-4 h-32 flex flex-col justify-between hover:bg-zinc-100 transition";
      card.innerHTML = `
        <div class="font-semibold text-base truncate">${project.name}</div>
        <div class="text-xs text-zinc-500 truncate">${project.path}</div>
      `;
      grid.appendChild(card);
    });
  }
});
