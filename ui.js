const sidebar = document.getElementById("sidebar");
const documentBody = document.getElementById("documentBody");

function updateUI() {
  let canvasDiv = document.getElementById("canvasDiv");
  if (window.innerWidth < 900) {
    sidebar.classList.remove("animate");
    sidebar.style.visibility = "hidden";
    sidebar.style.width = "0%";
    documentBody.style.width = "100%";
    sidebarButton.style.visibility = "visible";
    //ribbon.style.visibility = "hidden";
    //mobileRibbon.style.visibility = "visible";
    if (canvasDiv) {
      canvasDiv.style.width = "203px";
      canvasDiv.style.height = "205px";
    }
    try {
      //canvas.style.width = "80%";
    } catch {}
  } else {
    sidebar.style.visibility = "visible";
    sidebar.style.width = "220px";
    sidebar.classList.add("animate");
    documentBody.style.width = "80%";
    sidebarButton.style.visibility = "hidden";
    //ribbon.style.visibility = "visible";
    //mobileRibbon.style.visibility = "hidden";
    if (canvasDiv) {
      canvasDiv.style.width = "200px";
      canvasDiv.style.height = "200px";
    }
    try {
      //canvas.style.width = "50vh";
    } catch {}
  }
}

window.addEventListener("resize", (e) => {
  updateUI();
});
updateUI();

setTimeout(function () {
  updateUI();
}, 500);

function toggleSidebar() {
  if (sidebar.style.visibility == "hidden") {
    sidebar.style.visibility = "visible";
    sidebar.style.width = "200px";
    sidebar.classList.add("animate");
  } else {
    sidebar.classList.remove("animate");
    sidebar.style.visibility = "hidden";
    sidebar.style.width = "0%";
  }
}
