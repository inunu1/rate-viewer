async function search() {
  const keyword = document.getElementById("keyword").value.trim();
  const gameDate = document.getElementById("gameDate").value;
  const tbody = document.getElementById("rating-body");

  if (!keyword) {
    tbody.innerHTML = `<tr><td colspan="6" class="empty-state">検索ワードを入力してください</td></tr>`;
    return;
  }

  const apiUrl = `https://next-rate.vercel.app/api/trend?keyword=${encodeURIComponent(keyword)}`;
  const res = await fetch(apiUrl);
  const players = await res.json();

  if (!Array.isArray(players) || players.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="empty-state">該当するプレイヤーがいません</td></tr>`;
    return;
  }

  // 日付フィルタ用の日付を準備
  const selectedDate = gameDate ? new Date(gameDate) : null;
  const filterByDate = (dateStr) => {
    if (!selectedDate) return true;
    const itemDate = new Date(dateStr);
    return itemDate.toDateString() === selectedDate.toDateString();
  };

  let rowsHtml = "";

  players.forEach((p) => {
    const history = Array.isArray(p.history) ? p.history : [];
    
    // 日付でフィルタリング
    const filteredHistory = gameDate ? history.filter(h => h.playedAt && filterByDate(h.playedAt)) : history;

    if (filteredHistory.length === 0) {
      if (history.length === 0) {
        rowsHtml += `
          <tr>
            <td>${p.name}</td>
            <td colspan="5" class="empty-state">対局履歴なし</td>
          </tr>
        `;
      } else if (gameDate) {
        rowsHtml += `
          <tr>
            <td>${p.name}</td>
            <td colspan="5" class="empty-state">指定した日付の対局履歴なし</td>
          </tr>
        `;
      }
      return;
    }

    filteredHistory.forEach((h, index) => {
      const nameCell = index === 0 ? p.name : "";
      const dateText = h.playedAt && typeof h.playedAt === "string"
        ? new Date(h.playedAt).toLocaleString("ja-JP", { dateStyle: "short", timeStyle: "short" })
        : "-";

      rowsHtml += `
        <tr>
          <td>${nameCell}</td>
          <td>${h.rate}</td>
          <td>${h.opponent ?? "-"}</td>
          <td>${h.opponentRate ?? "-"}</td>
          <td>${h.result ?? "-"}</td>
          <td>${dateText}</td>
        </tr>
      `;
    });
  });

  tbody.innerHTML = rowsHtml;
}
