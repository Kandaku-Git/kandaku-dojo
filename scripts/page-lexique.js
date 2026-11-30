const lexiqueSearch = document.getElementById("lexiqueSearch");
const lexiqueRows = Array.from(document.querySelectorAll("#lexiqueListe .lexique-line"), row => ({
  row, text: Array.from(row.children, cell => cell.textContent.toLowerCase())
}));

lexiqueSearch.parentElement.hidden = false;
lexiqueSearch.addEventListener("input", () => {
  const query = lexiqueSearch.value.trim().toLowerCase();
  for (const {row, text} of lexiqueRows) {
    row.hidden = !text.some(value => value.includes(query));
  }
});
