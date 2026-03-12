import { useState, useEffect, useRef } from "react";

const STAFF_LIST = [
  { id: 1, name: "山田 太郎" },
  { id: 2, name: "佐藤 美咲" },
  { id: 3, name: "田中 葵" },
  { id: 4, name: "鈴木 一郎" },
];

const USERS = [
  {
    id: 1,
    name: "田中 花子",
    age: 32,
    type: "身体障がい",
    level: "A",
    staff: "山田 太郎",
    status: "在宅",
  },
  {
    id: 2,
    name: "鈴木 健太",
    age: 25,
    type: "知的障がい",
    level: "B1",
    staff: "佐藤 美咲",
    status: "在宅",
  },
  {
    id: 3,
    name: "山本 さくら",
    age: 41,
    type: "精神障がい",
    level: "B2",
    staff: "山田 太郎",
    status: "外泊",
  },
  {
    id: 4,
    name: "伊藤 誠",
    age: 29,
    type: "発達障がい",
    level: "A",
    staff: "田中 葵",
    status: "入院",
  },
  {
    id: 5,
    name: "渡辺 ゆみ",
    age: 37,
    type: "身体障がい",
    level: "B1",
    staff: "佐藤 美咲",
    status: "LINE巡回",
  },
  {
    id: 6,
    name: "中村 光",
    age: 22,
    type: "知的障がい",
    level: "A",
    staff: "田中 葵",
    status: "在宅",
  },
];

const USER_STATUS = {
  在宅: {
    icon: "🏠",
    color: "#374151",
    bg: "#f3f4f6",
    border: "#e5e7eb",
    locked: false,
    isLine: false,
  },
  外泊: {
    icon: "🌙",
    color: "#6b7280",
    bg: "#f3f4f6",
    border: "#d1d5db",
    locked: true,
    isLine: false,
  },
  入院: {
    icon: "🏥",
    color: "#be123c",
    bg: "#fff1f2",
    border: "#fda4af",
    locked: true,
    isLine: false,
  },
  LINE巡回: {
    icon: "📱",
    color: "#06C755",
    bg: "#dcfce7",
    border: "#06C755",
    locked: false,
    isLine: true,
  },
};

const ROLES = {
  admin: {
    label: "正社員",
    badge: "#e94560",
    canEdit: true,
    canConfirmNote: true,
    canClearIntercom: true,
    canClearMessage: true,
    canClearHealth: true,
  },
  leader: {
    label: "現場リーダー",
    badge: "#0f3460",
    canEdit: true,
    canConfirmNote: false,
    canClearIntercom: true,
    canClearMessage: true,
    canClearHealth: false,
  },
  staff: {
    label: "一般スタッフ",
    badge: "#457b9d",
    canEdit: true,
    canConfirmNote: false,
    canClearIntercom: true,
    canClearMessage: false,
    canClearHealth: false,
  },
  newbie: {
    label: "新人",
    badge: "#52b788",
    canEdit: false,
    canConfirmNote: false,
    canClearIntercom: false,
    canClearMessage: false,
    canClearHealth: false,
  },
};

const CONDITIONS = ["良好", "普通", "やや不調", "不調", "要注意"];
const CONDITION_COLOR = {
  良好: { bg: "#d1fae5", text: "#065f46" },
  普通: { bg: "#e0f2fe", text: "#0c4a6e" },
  やや不調: { bg: "#fef3c7", text: "#92400e" },
  不調: { bg: "#fee2e2", text: "#991b1b" },
  要注意: { bg: "#fce7f3", text: "#9d174d" },
};

const WEEKDAY_JA = ["日", "月", "火", "水", "木", "金", "土"];
const isHealthAlert = (r) =>
  r && ((r.temp && parseFloat(r.temp) >= 37.0) || r.condition === "要注意");
const makeEmptyReport = () => ({
  morning: {
    visitTime: "",
    writer: "",
    noAnswer: false,
    noAnswerCleared: false,
    temp: "",
    condition: "良好",
    healthAlertCleared: false,
    plan: "",
    appearance: "",
    message: "",
    messageChecked: false,
    note: "",
    noteChecked: false,
    savedBy: "",
    savedAt: "",
  },
  night: {
    visitTime: "",
    writer: "",
    noAnswer: false,
    noAnswerCleared: false,
    temp: "",
    condition: "良好",
    healthAlertCleared: false,
    actual: "",
    appearance: "",
    message: "",
    messageChecked: false,
    note: "",
    noteChecked: false,
    savedBy: "",
    savedAt: "",
  },
});

const today = new Date();
const todayKey = `${today.getFullYear()}-${String(
  today.getMonth() + 1
).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
const dateKey = (y, m, d) =>
  `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

// ★ iOS日本語入力対応のInputコンポーネント
function JapaneseInput({ value, onChange, placeholder, style, type = "text" }) {
  const [localValue, setLocalValue] = useState(value || "");
  const isComposing = useRef(false);

  useEffect(() => {
    if (!isComposing.current) setLocalValue(value || "");
  }, [value]);

  return (
    <input
      type={type}
      value={localValue}
      placeholder={placeholder}
      style={style}
      onCompositionStart={() => {
        isComposing.current = true;
      }}
      onCompositionEnd={(e) => {
        isComposing.current = false;
        setLocalValue(e.target.value);
        onChange(e.target.value);
      }}
      onChange={(e) => {
        setLocalValue(e.target.value);
        if (!isComposing.current) onChange(e.target.value);
      }}
      onBlur={(e) => {
        isComposing.current = false;
        setLocalValue(e.target.value);
        onChange(e.target.value);
      }}
    />
  );
}

// ★ iOS日本語入力対応のTextareaコンポーネント
function JapaneseTextarea({ value, onChange, placeholder, style, rows = 4 }) {
  const [localValue, setLocalValue] = useState(value || "");
  const isComposing = useRef(false);

  useEffect(() => {
    if (!isComposing.current) setLocalValue(value || "");
  }, [value]);

  return (
    <textarea
      value={localValue}
      placeholder={placeholder}
      rows={rows}
      style={style}
      onCompositionStart={() => {
        isComposing.current = true;
      }}
      onCompositionEnd={(e) => {
        isComposing.current = false;
        setLocalValue(e.target.value);
        onChange(e.target.value);
      }}
      onChange={(e) => {
        setLocalValue(e.target.value);
        if (!isComposing.current) onChange(e.target.value);
      }}
      onBlur={(e) => {
        isComposing.current = false;
        setLocalValue(e.target.value);
        onChange(e.target.value);
      }}
    />
  );
}

function useWindowWidth() {
  const [w, setW] = useState(() => window.innerWidth || 800);
  useEffect(() => {
    const fn = () => setW(window.innerWidth || 800);
    fn();
    window.addEventListener("resize", fn);
    const t = setInterval(fn, 500);
    return () => {
      window.removeEventListener("resize", fn);
      clearInterval(t);
    };
  }, []);
  return w;
}

export default function WelfareApp() {
  const [currentRole, setCurrentRole] = useState("staff");
  const [mainScreen, setMainScreen] = useState("calendar");
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [selectedUser, setSelectedUser] = useState(USERS[0]);
  const [activeSession, setActiveSession] = useState("morning");
  const [calYear, setCalYear] = useState(today.getFullYear());
  const [calMonth, setCalMonth] = useState(today.getMonth());
  const [allReports, setAllReports] = useState({
    [todayKey]: Object.fromEntries(USERS.map((u) => [u.id, makeEmptyReport()])),
  });
  const [userStatuses, setUserStatuses] = useState(
    Object.fromEntries(USERS.map((u) => [u.id, u.status]))
  );
  const [editMode, setEditMode] = useState({});
  const [savedFlash, setSavedFlash] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [mobileScreen, setMobileScreen] = useState("list");
  const [printMode, setPrintMode] = useState(null);

  const windowWidth = useWindowWidth();
  const isMobile = windowWidth < 750;
  const role = ROLES[currentRole];

  const getReports = (dk) =>
    allReports[dk] ||
    Object.fromEntries(USERS.map((u) => [u.id, makeEmptyReport()]));
  const ensureDate = (dk) => {
    if (!allReports[dk])
      setAllReports((p) => ({
        ...p,
        [dk]: Object.fromEntries(USERS.map((u) => [u.id, makeEmptyReport()])),
      }));
  };

  const upd = (userId, session, field, value) => {
    ensureDate(selectedDate);
    setAllReports((p) => ({
      ...p,
      [selectedDate]: {
        ...p[selectedDate],
        [userId]: {
          ...p[selectedDate]?.[userId],
          [session]: {
            ...p[selectedDate]?.[userId]?.[session],
            [field]: value,
          },
        },
      },
    }));
  };

  const handleSave = (userId, session) => {
    const now = new Date().toLocaleTimeString("ja-JP", {
      hour: "2-digit",
      minute: "2-digit",
    });
    ensureDate(selectedDate);
    setAllReports((p) => ({
      ...p,
      [selectedDate]: {
        ...p[selectedDate],
        [userId]: {
          ...p[selectedDate]?.[userId],
          [session]: {
            ...p[selectedDate]?.[userId]?.[session],
            savedBy: role.label,
            savedAt: now,
          },
        },
      },
    }));
    setEditMode((p) => ({
      ...p,
      [`${selectedDate}-${userId}-${session}`]: false,
    }));
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 2000);
  };

  const getDayStatus = (dk) => {
    const rpts = allReports[dk];
    if (!rpts) return { saved: 0, alert: false };
    let saved = 0,
      alert = false;
    USERS.forEach((u) => {
      const r = rpts[u.id];
      if (!r) return;
      if (r.morning.savedAt || r.night.savedAt) saved++;
      if (
        (isHealthAlert(r.morning) && !r.morning.healthAlertCleared) ||
        (isHealthAlert(r.night) && !r.night.healthAlertCleared) ||
        (r.morning.note && !r.morning.noteChecked) ||
        (r.night.note && !r.night.noteChecked) ||
        (r.morning.message && !r.morning.messageChecked) ||
        (r.night.message && !r.night.messageChecked) ||
        (r.morning.noAnswer && !r.morning.noAnswerCleared) ||
        (r.night.noAnswer && !r.night.noAnswerCleared)
      )
        alert = true;
    });
    return {
      saved,
      alert,
      partial: saved > 0 && saved < USERS.length,
      full: saved === USERS.length,
    };
  };

  const filteredUsers = USERS.filter(
    (u) =>
      u.name.includes(searchText) ||
      u.type.includes(searchText) ||
      u.staff.includes(searchText)
  );

  // ============================================================
  // カレンダー
  // ============================================================
  const CalendarScreen = () => {
    const firstWd = new Date(calYear, calMonth, 1).getDay();
    const lastDay = new Date(calYear, calMonth + 1, 0).getDate();
    const totalCells = Math.ceil((firstWd + lastDay) / 7) * 7;
    const prevMonth = () => {
      if (calMonth === 0) {
        setCalYear((y) => y - 1);
        setCalMonth(11);
      } else setCalMonth((m) => m - 1);
    };
    const nextMonth = () => {
      if (calMonth === 11) {
        setCalYear((y) => y + 1);
        setCalMonth(0);
      } else setCalMonth((m) => m + 1);
    };
    return (
      <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
        <div
          style={{
            background: "white",
            borderBottom: "1px solid #e5e7eb",
            padding: "10px 16px",
            display: "flex",
            alignItems: "center",
            gap: 10,
            flexShrink: 0,
          }}
        >
          <button
            onClick={prevMonth}
            style={{
              background: "#f3f4f6",
              border: "none",
              borderRadius: 8,
              padding: "10px 16px",
              fontSize: 18,
              cursor: "pointer",
              fontWeight: 700,
              minWidth: 44,
              minHeight: 44,
            }}
          >
            ‹
          </button>
          <div
            style={{
              flex: 1,
              textAlign: "center",
              fontWeight: 700,
              fontSize: 18,
              color: "#1a1a2e",
            }}
          >
            {calYear}年 {calMonth + 1}月
          </div>
          <button
            onClick={nextMonth}
            style={{
              background: "#f3f4f6",
              border: "none",
              borderRadius: 8,
              padding: "10px 16px",
              fontSize: 18,
              cursor: "pointer",
              fontWeight: 700,
              minWidth: 44,
              minHeight: 44,
            }}
          >
            ›
          </button>
        </div>
        <div
          style={{
            background: "white",
            borderBottom: "1px solid #f0f0f0",
            padding: "6px 16px",
            display: "flex",
            gap: 10,
            flexWrap: "wrap",
            flexShrink: 0,
          }}
        >
          {[
            { color: "#22c55e", bg: "#dcfce7", label: "全員記入済み" },
            { color: "#f59e0b", bg: "#fef3c7", label: "一部記入済み" },
            { color: "#e94560", bg: "#fff1f2", label: "アラートあり" },
          ].map((l) => (
            <span
              key={l.label}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 4,
                fontSize: 11,
              }}
            >
              <span
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: 4,
                  background: l.bg,
                  border: `1.5px solid ${l.color}`,
                  display: "inline-block",
                }}
              />
              <span style={{ color: "#374151" }}>{l.label}</span>
            </span>
          ))}
        </div>
        <div style={{ flex: 1, overflowY: "auto", padding: 10 }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(7,1fr)",
              gap: 3,
              marginBottom: 3,
            }}
          >
            {WEEKDAY_JA.map((w, i) => (
              <div
                key={w}
                style={{
                  textAlign: "center",
                  fontSize: 12,
                  fontWeight: 700,
                  padding: "4px 0",
                  color: i === 0 ? "#ef4444" : i === 6 ? "#3b82f6" : "#374151",
                }}
              >
                {w}
              </div>
            ))}
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(7,1fr)",
              gap: 3,
            }}
          >
            {Array.from({ length: totalCells }, (_, i) => {
              const dayNum = i - firstWd + 1;
              const valid = dayNum >= 1 && dayNum <= lastDay;
              if (!valid)
                return (
                  <div key={i} style={{ minHeight: isMobile ? 56 : 72 }} />
                );
              const dk = dateKey(calYear, calMonth, dayNum);
              const wd = new Date(calYear, calMonth, dayNum).getDay();
              const isSelected = dk === selectedDate;
              const isTodayCell = dk === todayKey;
              const { saved, alert, partial, full } = getDayStatus(dk);
              let bgColor = "white",
                borderColor = "#e5e7eb";
              if (alert) {
                bgColor = "#fff1f2";
                borderColor = "#e94560";
              } else if (full) {
                bgColor = "#dcfce7";
                borderColor = "#22c55e";
              } else if (partial) {
                bgColor = "#fef3c7";
                borderColor = "#f59e0b";
              }
              if (isSelected) borderColor = "#6366f1";
              return (
                <div
                  key={i}
                  onClick={() => {
                    setSelectedDate(dk);
                    ensureDate(dk);
                    setMainScreen("report");
                    setMobileScreen("list");
                  }}
                  style={{
                    minHeight: isMobile ? 56 : 72,
                    background: bgColor,
                    border: `2px solid ${isSelected ? "#6366f1" : borderColor}`,
                    borderRadius: 10,
                    padding: "4px 5px",
                    cursor: "pointer",
                    boxShadow: isSelected ? "0 0 0 2px #818cf8" : "none",
                    WebkitTapHighlightColor: "transparent",
                  }}
                >
                  <div
                    style={{
                      fontSize: isMobile ? 14 : 16,
                      fontWeight: 700,
                      color: isSelected
                        ? "#4f46e5"
                        : isTodayCell
                        ? "#f59e0b"
                        : wd === 0
                        ? "#ef4444"
                        : wd === 6
                        ? "#3b82f6"
                        : "#1a1a2e",
                    }}
                  >
                    {dayNum}
                    {isTodayCell && (
                      <span
                        style={{
                          fontSize: 9,
                          background: "#f59e0b",
                          color: "white",
                          borderRadius: 6,
                          padding: "1px 4px",
                          marginLeft: 3,
                        }}
                      >
                        今日
                      </span>
                    )}
                  </div>
                  {saved > 0 && (
                    <div
                      style={{
                        fontSize: 10,
                        marginTop: 2,
                        color: full ? "#065f46" : "#92400e",
                        fontWeight: 600,
                      }}
                    >
                      {saved}/{USERS.length}名
                    </div>
                  )}
                  {alert && <div style={{ fontSize: 11 }}>🚨</div>}
                </div>
              );
            })}
          </div>
        </div>
        {selectedDate && (
          <div
            style={{
              background: "white",
              borderTop: "1px solid #e5e7eb",
              padding: "10px 16px",
              flexShrink: 0,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 8,
              }}
            >
              <div style={{ fontWeight: 700, fontSize: 14 }}>
                📅 {selectedDate.replace(/-/g, "/")} の日報
              </div>
              <div style={{ display: "flex", gap: 6 }}>
                <button
                  onClick={() =>
                    setPrintMode({ type: "dayAll", date: selectedDate })
                  }
                  style={{
                    background: "#f3f4f6",
                    border: "none",
                    borderRadius: 8,
                    padding: "8px 12px",
                    fontSize: 12,
                    cursor: "pointer",
                    fontWeight: 600,
                    minHeight: 44,
                  }}
                >
                  🖨️ 印刷
                </button>
                <button
                  onClick={() => {
                    setMainScreen("report");
                    setMobileScreen("list");
                  }}
                  style={{
                    background: "#6366f1",
                    color: "white",
                    border: "none",
                    borderRadius: 8,
                    padding: "8px 14px",
                    fontSize: 12,
                    cursor: "pointer",
                    fontWeight: 700,
                    minHeight: 44,
                  }}
                >
                  📝 日報を開く
                </button>
              </div>
            </div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {USERS.map((u) => {
                const r = getReports(selectedDate)[u.id];
                const st = USER_STATUS[userStatuses[u.id]];
                const mDone = r?.morning?.savedAt,
                  nDone = r?.night?.savedAt;
                const hasAlert =
                  (isHealthAlert(r?.morning) &&
                    !r?.morning?.healthAlertCleared) ||
                  (isHealthAlert(r?.night) && !r?.night?.healthAlertCleared) ||
                  (r?.morning?.note && !r?.morning?.noteChecked) ||
                  (r?.night?.note && !r?.night?.noteChecked);
                return (
                  <div
                    key={u.id}
                    onClick={() => {
                      setSelectedUser(u);
                      setMainScreen("report");
                      setMobileScreen("detail");
                    }}
                    style={{
                      padding: "8px 12px",
                      borderRadius: 10,
                      background: st.isLine
                        ? "#dcfce7"
                        : hasAlert
                        ? "#fff1f2"
                        : mDone || nDone
                        ? "#f0fdf4"
                        : "#f9fafb",
                      border: `1.5px solid ${
                        st.isLine
                          ? "#06C755"
                          : hasAlert
                          ? "#fda4af"
                          : mDone || nDone
                          ? "#86efac"
                          : "#e5e7eb"
                      }`,
                      cursor: "pointer",
                      fontSize: 12,
                      minHeight: 44,
                      display: "flex",
                      alignItems: "center",
                    }}
                  >
                    <span style={{ fontWeight: 600 }}>
                      {st.icon} {u.name}
                    </span>
                    <span style={{ marginLeft: 5, fontSize: 10 }}>
                      {st.locked
                        ? "🔒"
                        : `${mDone ? "🌅✓" : "🌅"}${nDone ? "🌙✓" : "🌙"}`}
                      {hasAlert && !st.locked ? "🚨" : ""}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  };

  // ============================================================
  // 利用者リスト
  // ============================================================
  const UserList = () => (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          padding: "8px 12px",
          background: "#6366f1",
          color: "white",
          fontWeight: 700,
          fontSize: 13,
          flexShrink: 0,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span>📅 {selectedDate.replace(/-/g, "/")}</span>
        <button
          onClick={() => setMainScreen("calendar")}
          style={{
            background: "rgba(255,255,255,.2)",
            border: "none",
            borderRadius: 8,
            padding: "8px 12px",
            color: "white",
            fontSize: 12,
            cursor: "pointer",
            fontWeight: 600,
            minHeight: 44,
          }}
        >
          📆 カレンダーへ
        </button>
      </div>
      <div
        style={{
          padding: "8px 12px",
          borderBottom: "1px solid #f3f4f6",
          background: "white",
          flexShrink: 0,
        }}
      >
        <div style={{ position: "relative" }}>
          <span
            style={{
              position: "absolute",
              left: 10,
              top: "50%",
              transform: "translateY(-50%)",
              color: "#9ca3af",
            }}
          >
            🔍
          </span>
          <JapaneseInput
            value={searchText}
            onChange={setSearchText}
            placeholder="名前・種別で検索"
            style={{
              width: "100%",
              padding: "12px 12px 12px 32px",
              border: "1.5px solid #e5e7eb",
              borderRadius: 20,
              fontSize: 16,
              outline: "none",
              boxSizing: "border-box",
              WebkitAppearance: "none",
            }}
          />
        </div>
      </div>
      <div
        style={{
          padding: "6px 12px",
          background: "#fafafa",
          borderBottom: "1px solid #f0f0f0",
          flexShrink: 0,
        }}
      >
        <button
          onClick={() => setPrintMode({ type: "dayAll", date: selectedDate })}
          style={{
            width: "100%",
            padding: "10px",
            background: "#f3f4f6",
            border: "none",
            borderRadius: 8,
            fontSize: 13,
            cursor: "pointer",
            fontWeight: 600,
            minHeight: 44,
          }}
        >
          🖨️ 全員・この日を印刷
        </button>
      </div>
      <div
        style={{
          overflowY: "auto",
          flex: 1,
          padding: isMobile ? "10px 12px" : 0,
          display: "flex",
          flexDirection: "column",
          gap: isMobile ? 10 : 0,
        }}
      >
        {filteredUsers.map((user) => {
          const r = getReports(selectedDate)[user.id];
          const st = USER_STATUS[userStatuses[user.id]];
          const mDone = r?.morning?.savedAt,
            nDone = r?.night?.savedAt;
          const hasAlert =
            (isHealthAlert(r?.morning) && !r?.morning?.healthAlertCleared) ||
            (isHealthAlert(r?.night) && !r?.night?.healthAlertCleared) ||
            (r?.morning?.note && !r?.morning?.noteChecked) ||
            (r?.night?.note && !r?.night?.noteChecked) ||
            (r?.morning?.message && !r?.morning?.messageChecked) ||
            (r?.night?.message && !r?.night?.messageChecked) ||
            (r?.morning?.noAnswer && !r?.morning?.noAnswerCleared) ||
            (r?.night?.noAnswer && !r?.night?.noAnswerCleared);
          const isSelected = !isMobile && selectedUser?.id === user.id;
          return isMobile ? (
            <div
              key={user.id}
              onClick={() => {
                setSelectedUser(user);
                setMobileScreen("detail");
              }}
              style={{
                background: st.isLine ? "#f0fdf9" : "white",
                borderRadius: 14,
                padding: "14px 16px",
                boxShadow: "0 1px 6px rgba(0,0,0,.08)",
                cursor: "pointer",
                border: `2px solid ${
                  st.locked
                    ? "#d1d5db"
                    : st.isLine
                    ? "#06C755"
                    : hasAlert
                    ? "#fda4af"
                    : "#f0f0f0"
                }`,
                opacity: st.locked ? 0.65 : 1,
                WebkitTapHighlightColor: "transparent",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                }}
              >
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      flexWrap: "wrap",
                    }}
                  >
                    <span
                      style={{
                        fontSize: 17,
                        fontWeight: 700,
                        color: st.locked
                          ? "#9ca3af"
                          : st.isLine
                          ? "#06C755"
                          : "#1a1a2e",
                      }}
                    >
                      {user.name}
                    </span>
                    <span style={{ fontSize: 11, color: "#6b7280" }}>
                      {user.age}歳
                    </span>
                    <span
                      style={{
                        fontSize: 11,
                        padding: "3px 8px",
                        borderRadius: 10,
                        background: st.bg,
                        color: st.color,
                        border: `1px solid ${st.border}`,
                        fontWeight: 700,
                      }}
                    >
                      {st.icon} {userStatuses[user.id]}
                    </span>
                  </div>
                  <div style={{ fontSize: 12, color: "#6b7280", marginTop: 3 }}>
                    {user.type} ／ {user.staff}
                  </div>
                  <div
                    style={{
                      display: "flex",
                      gap: 5,
                      marginTop: 8,
                      flexWrap: "wrap",
                    }}
                  >
                    {st.locked ? (
                      <span
                        style={{
                          fontSize: 11,
                          padding: "3px 10px",
                          borderRadius: 10,
                          background: "#f3f4f6",
                          color: "#9ca3af",
                          fontWeight: 600,
                        }}
                      >
                        🔒 巡回不要（記入不可）
                      </span>
                    ) : (
                      <>
                        <span
                          style={{
                            fontSize: 11,
                            padding: "3px 8px",
                            borderRadius: 10,
                            background: mDone ? "#d1fae5" : "#f3f4f6",
                            color: mDone ? "#065f46" : "#9ca3af",
                            fontWeight: 600,
                          }}
                        >
                          🌅 朝{mDone ? "✓" : "未"}
                        </span>
                        <span
                          style={{
                            fontSize: 11,
                            padding: "3px 8px",
                            borderRadius: 10,
                            background: nDone ? "#ddd6fe" : "#f3f4f6",
                            color: nDone ? "#4c1d95" : "#9ca3af",
                            fontWeight: 600,
                          }}
                        >
                          🌙 夜{nDone ? "✓" : "未"}
                        </span>
                        {hasAlert && (
                          <span
                            style={{
                              fontSize: 11,
                              padding: "3px 8px",
                              borderRadius: 10,
                              background: "#fff1f2",
                              color: "#e94560",
                              fontWeight: 600,
                            }}
                          >
                            🚨アラート
                          </span>
                        )}
                      </>
                    )}
                  </div>
                </div>
                <span style={{ fontSize: 28, color: "#d1d5db", marginLeft: 8 }}>
                  ›
                </span>
              </div>
            </div>
          ) : (
            <div
              key={user.id}
              onClick={() => setSelectedUser(user)}
              style={{
                padding: "11px 14px",
                cursor: "pointer",
                background: isSelected
                  ? st.isLine
                    ? "#f0fdf9"
                    : "#f0f4ff"
                  : "white",
                borderLeft: isSelected
                  ? `3px solid ${st.isLine ? "#06C755" : "#6366f1"}`
                  : "3px solid transparent",
                borderBottom: "1px solid #f9fafb",
                opacity: st.locked ? 0.6 : 1,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div
                  style={{
                    fontSize: 14,
                    fontWeight: 600,
                    color: st.locked
                      ? "#9ca3af"
                      : st.isLine
                      ? "#06C755"
                      : "#1a1a2e",
                  }}
                >
                  {user.name}
                </div>
                <span
                  style={{
                    fontSize: 11,
                    padding: "1px 6px",
                    borderRadius: 8,
                    background: st.bg,
                    color: st.color,
                    fontWeight: 700,
                    border: `1px solid ${st.border}`,
                  }}
                >
                  {st.icon} {userStatuses[user.id]}
                </span>
              </div>
              <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 2 }}>
                {user.type}
              </div>
              <div style={{ display: "flex", gap: 4, marginTop: 4 }}>
                {st.locked ? (
                  <span
                    style={{
                      fontSize: 10,
                      padding: "1px 6px",
                      borderRadius: 8,
                      background: "#f3f4f6",
                      color: "#9ca3af",
                    }}
                  >
                    🔒 記入不可
                  </span>
                ) : (
                  <>
                    <span
                      style={{
                        fontSize: 10,
                        padding: "1px 6px",
                        borderRadius: 8,
                        background: mDone ? "#d1fae5" : "#f3f4f6",
                        color: mDone ? "#065f46" : "#9ca3af",
                      }}
                    >
                      🌅{mDone ? "✓" : "未"}
                    </span>
                    <span
                      style={{
                        fontSize: 10,
                        padding: "1px 6px",
                        borderRadius: 8,
                        background: nDone ? "#ddd6fe" : "#f3f4f6",
                        color: nDone ? "#4c1d95" : "#9ca3af",
                      }}
                    >
                      🌙{nDone ? "✓" : "未"}
                    </span>
                    {hasAlert && (
                      <span
                        style={{
                          fontSize: 10,
                          padding: "1px 6px",
                          borderRadius: 8,
                          background: "#fff1f2",
                          color: "#e94560",
                        }}
                      >
                        🚨
                      </span>
                    )}
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  // ============================================================
  // 日報フォーム
  // ============================================================
  const ReportForm = () => {
    const userStatus = userStatuses[selectedUser.id];
    const st = USER_STATUS[userStatus];
    const r = getReports(selectedDate)[selectedUser.id] || makeEmptyReport();
    const rep = r[activeSession] || {};
    const editKey = `${selectedDate}-${selectedUser.id}-${activeSession}`;
    const isEdit = role.canEdit && !!editMode[editKey] && !st.locked;
    const curHealthAlert = isHealthAlert(rep) && !rep.healthAlertCleared;

    const lStyle = {
      display: "block",
      fontSize: 13,
      fontWeight: 700,
      color: "#374151",
      marginBottom: 8,
    };
    // ★ iOS対応：font-size:16px以上でズーム防止、padding大きめ
    const iStyle = {
      width: "100%",
      padding: "14px",
      border: "1.5px solid #e5e7eb",
      borderRadius: 10,
      fontSize: 16,
      outline: "none",
      boxSizing: "border-box",
      fontFamily: "inherit",
      color: "#1a1a2e",
      background: "#fafafa",
      WebkitAppearance: "none",
      appearance: "none",
    };
    const roStyle = {
      padding: "12px 14px",
      background: "#f3f4f6",
      borderRadius: 10,
      fontSize: 15,
      color: "#374151",
      minHeight: 46,
      whiteSpace: "pre-wrap",
    };
    const card = {
      background: "white",
      borderRadius: 14,
      padding: isMobile ? 16 : 20,
      boxShadow: "0 2px 8px rgba(0,0,0,.07)",
    };
    // ★ ボタンのタップ領域を広く
    const btnBase = {
      border: "none",
      borderRadius: 12,
      cursor: "pointer",
      fontWeight: 700,
      fontFamily: "inherit",
      WebkitTapHighlightColor: "transparent",
    };

    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          height: "100%",
          background: st.isLine ? "#f0fdf9" : st.locked ? "#fafafa" : "#f0f4f8",
        }}
      >
        {isMobile && (
          <div
            style={{
              background: st.isLine
                ? "#06C755"
                : st.locked
                ? "#e5e7eb"
                : "white",
              borderBottom: "1px solid #e5e7eb",
              padding: "10px 14px",
              display: "flex",
              alignItems: "center",
              gap: 8,
              flexShrink: 0,
            }}
          >
            <button
              onClick={() => setMobileScreen("list")}
              style={{
                ...btnBase,
                background: "rgba(0,0,0,.1)",
                padding: "10px 16px",
                fontSize: 15,
                color: st.isLine ? "white" : "#374151",
                minHeight: 44,
                minWidth: 70,
              }}
            >
              ‹ 戻る
            </button>
            <div style={{ flex: 1 }}>
              <div
                style={{
                  fontSize: 15,
                  fontWeight: 700,
                  color: st.isLine
                    ? "white"
                    : st.locked
                    ? "#9ca3af"
                    : "#1a1a2e",
                }}
              >
                {selectedUser.name} さん
              </div>
              <div
                style={{
                  fontSize: 11,
                  color: st.isLine ? "rgba(255,255,255,.8)" : "#6b7280",
                }}
              >
                {selectedDate.replace(/-/g, "/")} ／ {selectedUser.type}
              </div>
            </div>
            {!st.locked && role.canEdit && (
              <button
                onClick={() =>
                  setEditMode((p) => ({ ...p, [editKey]: !p[editKey] }))
                }
                style={{
                  ...btnBase,
                  padding: "10px 14px",
                  fontSize: 14,
                  background: isEdit ? "#fef3c7" : "rgba(0,0,0,.1)",
                  color: isEdit ? "#92400e" : st.isLine ? "white" : "#374151",
                  boxShadow: isEdit ? "0 0 0 2px #f59e0b" : "none",
                  minHeight: 44,
                  minWidth: 60,
                }}
              >
                {isEdit ? "✏️" : "👁️"}
              </button>
            )}
          </div>
        )}

        <div
          style={{
            padding: "10px 16px",
            flexShrink: 0,
            fontWeight: 700,
            fontSize: 13,
            background: st.locked
              ? userStatus === "入院"
                ? "#fff1f2"
                : "#f3f4f6"
              : st.isLine
              ? "#06C755"
              : "white",
            color: st.locked
              ? userStatus === "入院"
                ? "#be123c"
                : "#6b7280"
              : st.isLine
              ? "white"
              : "#374151",
            borderBottom: `2px solid ${
              st.isLine ? "#06C755" : st.locked ? "#d1d5db" : "#e5e7eb"
            }`,
            display: "flex",
            alignItems: "center",
            gap: 8,
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 18 }}>{st.icon}</span>
            <div>
              <span style={{ fontSize: 14 }}>
                {selectedUser.name} さん ― {userStatus}
              </span>
              {st.locked && (
                <span style={{ marginLeft: 8, fontSize: 12, opacity: 0.8 }}>
                  （巡回不要・ロック中）
                </span>
              )}
              {st.isLine && (
                <span style={{ marginLeft: 8, fontSize: 12, opacity: 0.9 }}>
                  📱 LINE巡回が必要です
                </span>
              )}
            </div>
          </div>
          {(role.canConfirmNote || currentRole === "leader") && (
            <select
              value={userStatus}
              onChange={(e) =>
                setUserStatuses((p) => ({
                  ...p,
                  [selectedUser.id]: e.target.value,
                }))
              }
              style={{
                background: "rgba(255,255,255,.9)",
                border: "none",
                borderRadius: 10,
                padding: "8px 10px",
                fontSize: 13,
                cursor: "pointer",
                fontWeight: 600,
                color: "#374151",
                minHeight: 44,
                WebkitAppearance: "none",
              }}
            >
              {Object.keys(USER_STATUS).map((s) => (
                <option key={s} value={s}>
                  {USER_STATUS[s].icon} {s}
                </option>
              ))}
            </select>
          )}
        </div>

        {st.locked ? (
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: 40,
              gap: 16,
            }}
          >
            <div style={{ fontSize: 60 }}>{st.icon}</div>
            <div
              style={{
                fontSize: 20,
                fontWeight: 700,
                color: userStatus === "入院" ? "#be123c" : "#6b7280",
              }}
            >
              {userStatus}中
            </div>
            <div
              style={{
                fontSize: 14,
                color: "#9ca3af",
                textAlign: "center",
                lineHeight: 1.8,
              }}
            >
              {userStatus === "入院"
                ? "入院中のため巡回は不要です。\n退院後にステータスを「在宅」に変更してください。"
                : "外泊中のため巡回は不要です。\n帰宅後にステータスを「在宅」に変更してください。"}
            </div>
          </div>
        ) : (
          <>
            <div
              style={{
                background: "white",
                borderBottom: "1px solid #e5e7eb",
                padding: isMobile ? "8px 14px" : "8px 16px",
                display: "flex",
                alignItems: "center",
                gap: 8,
                flexShrink: 0,
              }}
            >
              <div
                style={{ display: "flex", gap: 8, flex: isMobile ? 1 : "none" }}
              >
                {[
                  { key: "morning", icon: "🌅", label: "朝の記録" },
                  { key: "night", icon: "🌙", label: "夜の記録" },
                ].map((s) => (
                  <button
                    key={s.key}
                    onClick={() => setActiveSession(s.key)}
                    style={{
                      ...btnBase,
                      flex: isMobile ? 1 : "none",
                      padding: isMobile ? "12px 8px" : "8px 16px",
                      fontSize: isMobile ? 14 : 13,
                      background:
                        activeSession === s.key
                          ? s.key === "morning"
                            ? "#f59e0b"
                            : "#6366f1"
                          : "#f3f4f6",
                      color: activeSession === s.key ? "white" : "#6b7280",
                      minHeight: 44,
                    }}
                  >
                    {s.icon} {s.label}
                    {r[s.key]?.savedAt && " ✓"}
                  </button>
                ))}
              </div>
              {!isMobile && (
                <div style={{ display: "flex", gap: 6, marginLeft: "auto" }}>
                  <button
                    onClick={() =>
                      setPrintMode({
                        type: "day1",
                        userId: selectedUser.id,
                        date: selectedDate,
                      })
                    }
                    style={{
                      ...btnBase,
                      padding: "8px 12px",
                      background: "#f3f4f6",
                      fontSize: 12,
                      minHeight: 44,
                    }}
                  >
                    🖨️ この日
                  </button>
                  <button
                    onClick={() =>
                      setPrintMode({ type: "month1", userId: selectedUser.id })
                    }
                    style={{
                      ...btnBase,
                      padding: "8px 12px",
                      background: "#f3f4f6",
                      fontSize: 12,
                      minHeight: 44,
                    }}
                  >
                    🖨️ 月まとめ
                  </button>
                  {role.canEdit && (
                    <button
                      onClick={() =>
                        setEditMode((p) => ({ ...p, [editKey]: !p[editKey] }))
                      }
                      style={{
                        ...btnBase,
                        padding: "8px 18px",
                        fontSize: 13,
                        background: isEdit ? "#fef3c7" : "#f3f4f6",
                        color: isEdit ? "#92400e" : "#374151",
                        boxShadow: isEdit ? "0 0 0 2px #f59e0b" : "none",
                        minHeight: 44,
                      }}
                    >
                      {isEdit ? "✏️ 編集中" : "👁️ 閲覧中"}
                    </button>
                  )}
                </div>
              )}
            </div>

            {!isMobile && (
              <div style={{ padding: "12px 20px 0", flexShrink: 0 }}>
                <h2 style={{ margin: 0, fontSize: 18, color: "#1a1a2e" }}>
                  {selectedUser.name} さんの日報
                </h2>
                <div style={{ fontSize: 11, color: "#6b7280", marginTop: 2 }}>
                  {selectedDate.replace(/-/g, "/")} ／ {selectedUser.type} ／
                  担当：{selectedUser.staff}
                </div>
              </div>
            )}

            {st.isLine && (
              <div
                style={{
                  margin: isMobile ? "8px 14px 0" : "8px 20px 0",
                  padding: "12px 14px",
                  borderRadius: 12,
                  fontSize: 13,
                  fontWeight: 700,
                  background: "#06C755",
                  color: "white",
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  flexShrink: 0,
                }}
              >
                <span style={{ fontSize: 18 }}>📱</span>
                <div>
                  <div>LINE巡回対応が必要な利用者さんです</div>
                  <div
                    style={{
                      fontSize: 11,
                      fontWeight: 400,
                      opacity: 0.9,
                      marginTop: 2,
                    }}
                  >
                    LINEでの連絡・確認を忘れずに行ってください
                  </div>
                </div>
              </div>
            )}

            {role.canEdit && (
              <div
                style={{
                  margin: isMobile ? "8px 14px 0" : "8px 20px 0",
                  padding: "8px 12px",
                  borderRadius: 10,
                  fontSize: 12,
                  flexShrink: 0,
                  background: isEdit ? "#fef9c3" : "#f0fdf4",
                  border: `1px solid ${isEdit ? "#fcd34d" : "#86efac"}`,
                  color: isEdit ? "#713f12" : "#166534",
                }}
              >
                {isEdit
                  ? "✏️ 編集モード。入力後「保存」を押してください。"
                  : "👁️ 閲覧モード。「閲覧中」ボタンを押すと編集できます。"}
              </div>
            )}

            {isMobile && (
              <div
                style={{
                  padding: "8px 14px 0",
                  display: "flex",
                  gap: 6,
                  flexShrink: 0,
                }}
              >
                <button
                  onClick={() =>
                    setPrintMode({
                      type: "day1",
                      userId: selectedUser.id,
                      date: selectedDate,
                    })
                  }
                  style={{
                    ...btnBase,
                    flex: 1,
                    padding: "10px",
                    background: "#f3f4f6",
                    fontSize: 12,
                    minHeight: 44,
                  }}
                >
                  🖨️ この日を印刷
                </button>
                <button
                  onClick={() =>
                    setPrintMode({ type: "month1", userId: selectedUser.id })
                  }
                  style={{
                    ...btnBase,
                    flex: 1,
                    padding: "10px",
                    background: "#f3f4f6",
                    fontSize: 12,
                    minHeight: 44,
                  }}
                >
                  🖨️ 月まとめ印刷
                </button>
              </div>
            )}

            <div
              style={{
                overflowY: "auto",
                flex: 1,
                padding: isMobile ? 14 : 20,
              }}
            >
              <div
                style={{ display: "flex", flexDirection: "column", gap: 14 }}
              >
                {/* 訪問時刻 */}
                <div style={card}>
                  <label style={lStyle}>🕐 訪問時刻</label>
                  {isEdit ? (
                    <input
                      type="time"
                      value={rep.visitTime || ""}
                      onChange={(e) =>
                        upd(
                          selectedUser.id,
                          activeSession,
                          "visitTime",
                          e.target.value
                        )
                      }
                      style={{ ...iStyle, width: "auto", minWidth: 160 }}
                    />
                  ) : (
                    <div
                      style={{
                        fontSize: 22,
                        fontWeight: 700,
                        color: rep.visitTime ? "#1a1a2e" : "#9ca3af",
                        padding: "4px 0",
                      }}
                    >
                      {rep.visitTime || "未記入"}
                    </div>
                  )}
                </div>

                {/* 記入者 */}
                <div style={card}>
                  <label style={lStyle}>✍️ 記入者</label>
                  {isEdit ? (
                    <JapaneseInput
                      value={rep.writer || ""}
                      onChange={(v) =>
                        upd(selectedUser.id, activeSession, "writer", v)
                      }
                      placeholder="記入者名を入力してください"
                      style={iStyle}
                    />
                  ) : (
                    <div
                      style={{
                        ...roStyle,
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                      }}
                    >
                      {rep.writer ? (
                        <>
                          <span style={{ fontSize: 16 }}>👤</span>
                          <span style={{ fontWeight: 700, fontSize: 15 }}>
                            {rep.writer}
                          </span>
                        </>
                      ) : (
                        <span style={{ color: "#9ca3af" }}>未記入</span>
                      )}
                    </div>
                  )}
                </div>

                {/* インターホン */}
                <div
                  style={{
                    ...card,
                    background:
                      rep.noAnswer && !rep.noAnswerCleared
                        ? "#f5f3ff"
                        : "white",
                    border: `2px solid ${
                      rep.noAnswer && !rep.noAnswerCleared
                        ? "#7c3aed"
                        : "#f0f0f0"
                    }`,
                  }}
                >
                  <label style={lStyle}>🔔 インターホン応答無し</label>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 10,
                    }}
                  >
                    {isEdit && (
                      <button
                        onClick={() => {
                          upd(
                            selectedUser.id,
                            activeSession,
                            "noAnswer",
                            !rep.noAnswer
                          );
                          if (rep.noAnswer)
                            upd(
                              selectedUser.id,
                              activeSession,
                              "noAnswerCleared",
                              false
                            );
                        }}
                        style={{
                          ...btnBase,
                          padding: "14px",
                          border: `2px solid ${
                            rep.noAnswer ? "#7c3aed" : "#d1d5db"
                          }`,
                          background: rep.noAnswer ? "#7c3aed" : "white",
                          color: rep.noAnswer ? "white" : "#374151",
                          fontSize: 15,
                          minHeight: 50,
                        }}
                      >
                        {rep.noAnswer
                          ? "✓ 応答無しにしている"
                          : "応答無しにする"}
                      </button>
                    )}
                    {rep.noAnswer &&
                      (role.canClearIntercom ? (
                        <button
                          onClick={() =>
                            upd(
                              selectedUser.id,
                              activeSession,
                              "noAnswerCleared",
                              !rep.noAnswerCleared
                            )
                          }
                          style={{
                            ...btnBase,
                            padding: "14px",
                            background: rep.noAnswerCleared
                              ? "#22c55e"
                              : "#7c3aed",
                            color: "white",
                            fontSize: 15,
                            minHeight: 50,
                          }}
                        >
                          {rep.noAnswerCleared
                            ? "✅ 解除済み"
                            : "🔓 連絡取れた・解除する"}
                        </button>
                      ) : (
                        <div
                          style={{
                            padding: "12px 14px",
                            background: "#f3f4f6",
                            borderRadius: 10,
                            fontSize: 13,
                            color: "#6b7280",
                            fontWeight: 600,
                          }}
                        >
                          🔒 解除は一般スタッフ以上
                        </div>
                      ))}
                    {rep.noAnswer && !rep.noAnswerCleared && (
                      <div
                        style={{
                          padding: "12px",
                          background: "#7c3aed",
                          color: "white",
                          borderRadius: 10,
                          fontSize: 13,
                          fontWeight: 600,
                        }}
                      >
                        🔔 アラート中。連絡取れ次第「解除」してください。
                      </div>
                    )}
                    {!rep.noAnswer && (
                      <div style={{ fontSize: 13, color: "#9ca3af" }}>
                        応答無しの場合は編集モードでボタンを押してください
                      </div>
                    )}
                  </div>
                </div>

                {/* 体温・体調 */}
                <div
                  style={{
                    ...card,
                    background: curHealthAlert ? "#fff1f2" : "white",
                    border: `2px solid ${
                      curHealthAlert ? "#fda4af" : "#f0f0f0"
                    }`,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 12,
                    }}
                  >
                    <label style={{ ...lStyle, margin: 0 }}>
                      {curHealthAlert ? "🌡️ 体温・体調 ⚠️" : "🌡️ 体温・体調"}
                    </label>
                    {isHealthAlert(rep) &&
                      (role.canClearHealth ? (
                        <button
                          onClick={() =>
                            upd(
                              selectedUser.id,
                              activeSession,
                              "healthAlertCleared",
                              !rep.healthAlertCleared
                            )
                          }
                          style={{
                            ...btnBase,
                            padding: "8px 14px",
                            background: rep.healthAlertCleared
                              ? "#22c55e"
                              : "#be123c",
                            color: "white",
                            fontSize: 12,
                            minHeight: 44,
                          }}
                        >
                          {rep.healthAlertCleared
                            ? "✅ 解除済み"
                            : "🔓 解除する"}
                        </button>
                      ) : (
                        <span
                          style={{
                            fontSize: 12,
                            color: "#6b7280",
                            fontWeight: 600,
                          }}
                        >
                          🔒 正社員のみ解除可
                        </span>
                      ))}
                  </div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 12,
                    }}
                  >
                    <div>
                      <label style={{ ...lStyle, fontSize: 12 }}>
                        体温（℃）
                      </label>
                      {isEdit ? (
                        <input
                          type="number"
                          step="0.1"
                          min="34"
                          max="42"
                          value={rep.temp || ""}
                          onChange={(e) => {
                            upd(
                              selectedUser.id,
                              activeSession,
                              "temp",
                              e.target.value
                            );
                            upd(
                              selectedUser.id,
                              activeSession,
                              "healthAlertCleared",
                              false
                            );
                          }}
                          placeholder="36.5"
                          style={iStyle}
                        />
                      ) : (
                        <div
                          style={{
                            ...roStyle,
                            background:
                              rep.temp && parseFloat(rep.temp) >= 37.0
                                ? "#fee2e2"
                                : "#f3f4f6",
                            fontWeight: 700,
                            fontSize: 16,
                          }}
                        >
                          {rep.temp ? (
                            `${rep.temp}℃`
                          ) : (
                            <span
                              style={{
                                color: "#9ca3af",
                                fontWeight: 400,
                                fontSize: 14,
                              }}
                            >
                              未記入
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <div>
                      <label style={{ ...lStyle, fontSize: 12 }}>体調</label>
                      {isEdit ? (
                        <select
                          value={rep.condition || "良好"}
                          onChange={(e) => {
                            upd(
                              selectedUser.id,
                              activeSession,
                              "condition",
                              e.target.value
                            );
                            upd(
                              selectedUser.id,
                              activeSession,
                              "healthAlertCleared",
                              false
                            );
                          }}
                          style={iStyle}
                        >
                          {CONDITIONS.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <div
                          style={{
                            ...roStyle,
                            background: CONDITION_COLOR[rep.condition]?.bg,
                            color: CONDITION_COLOR[rep.condition]?.text,
                            fontWeight: 700,
                            display: "flex",
                            alignItems: "center",
                          }}
                        >
                          {rep.condition || "良好"}
                        </div>
                      )}
                    </div>
                  </div>
                  {curHealthAlert && (
                    <div
                      style={{
                        marginTop: 10,
                        padding: "10px 12px",
                        background: "#be123c",
                        color: "white",
                        borderRadius: 10,
                        fontSize: 13,
                        fontWeight: 600,
                      }}
                    >
                      🌡️{" "}
                      {rep.temp &&
                        parseFloat(rep.temp) >= 37.0 &&
                        `体温${rep.temp}℃ `}
                      {rep.condition === "要注意" && "体調「要注意」"}{" "}
                      {role.canClearHealth
                        ? "→ 解除ボタンを押してください。"
                        : "→ 正社員による解除が必要です。"}
                    </div>
                  )}
                </div>

                {/* 予定/実績 */}
                <div style={card}>
                  <label style={lStyle}>
                    {activeSession === "morning"
                      ? "📋 本日の予定"
                      : "✅ 実際に行ったこと"}
                  </label>
                  {isEdit ? (
                    <JapaneseTextarea
                      value={
                        activeSession === "morning"
                          ? rep.plan || ""
                          : rep.actual || ""
                      }
                      onChange={(v) =>
                        upd(
                          selectedUser.id,
                          activeSession,
                          activeSession === "morning" ? "plan" : "actual",
                          v
                        )
                      }
                      placeholder={
                        activeSession === "morning"
                          ? "例：午前は作業療法、午後は創作活動"
                          : "例：午前は作業療法を実施。"
                      }
                      rows={4}
                      style={{ ...iStyle, resize: "vertical" }}
                    />
                  ) : (
                    <div style={{ ...roStyle, minHeight: 70 }}>
                      {(activeSession === "morning"
                        ? rep.plan
                        : rep.actual) || (
                        <span style={{ color: "#9ca3af" }}>未記入</span>
                      )}
                    </div>
                  )}
                </div>

                {/* 本日のご様子 */}
                <div style={card}>
                  <label style={lStyle}>😊 本日のご様子</label>
                  {isEdit ? (
                    <JapaneseTextarea
                      value={rep.appearance || ""}
                      onChange={(v) =>
                        upd(selectedUser.id, activeSession, "appearance", v)
                      }
                      placeholder="例：朝から笑顔が多く、積極的に会話していた。"
                      rows={4}
                      style={{ ...iStyle, resize: "vertical" }}
                    />
                  ) : (
                    <div style={{ ...roStyle, minHeight: 80 }}>
                      {rep.appearance || (
                        <span style={{ color: "#9ca3af" }}>未記入</span>
                      )}
                    </div>
                  )}
                </div>

                {/* 伝達事項 */}
                <div
                  style={{
                    ...card,
                    background:
                      rep.message && !rep.messageChecked ? "#fffbeb" : "white",
                    border: `2px solid ${
                      rep.message && !rep.messageChecked ? "#f59e0b" : "#f0f0f0"
                    }`,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 10,
                    }}
                  >
                    <label style={{ ...lStyle, margin: 0 }}>
                      {rep.message && !rep.messageChecked
                        ? "📣 伝達事項（未確認）"
                        : "📣 伝達事項"}
                    </label>
                    {rep.message &&
                      (role.canClearMessage ? (
                        <button
                          onClick={() =>
                            upd(
                              selectedUser.id,
                              activeSession,
                              "messageChecked",
                              !rep.messageChecked
                            )
                          }
                          style={{
                            ...btnBase,
                            padding: "8px 14px",
                            background: rep.messageChecked
                              ? "#f59e0b"
                              : "#b45309",
                            color: "white",
                            fontSize: 12,
                            minHeight: 44,
                          }}
                        >
                          {rep.messageChecked ? "✅ 確認済み" : "確認する"}
                        </button>
                      ) : (
                        <span
                          style={{
                            fontSize: 12,
                            color: "#6b7280",
                            fontWeight: 600,
                          }}
                        >
                          🔒 リーダー以上が確認可
                        </span>
                      ))}
                  </div>
                  {isEdit ? (
                    <JapaneseTextarea
                      value={rep.message || ""}
                      onChange={(v) => {
                        upd(selectedUser.id, activeSession, "message", v);
                        if (!v)
                          upd(
                            selectedUser.id,
                            activeSession,
                            "messageChecked",
                            false
                          );
                      }}
                      placeholder="引継ぎや申し送り事項を記入してください"
                      rows={4}
                      style={{ ...iStyle, resize: "vertical" }}
                    />
                  ) : (
                    <div style={{ ...roStyle, minHeight: 60 }}>
                      {rep.message || (
                        <span style={{ color: "#9ca3af" }}>伝達事項なし</span>
                      )}
                    </div>
                  )}
                  {rep.message && !rep.messageChecked && (
                    <div
                      style={{
                        marginTop: 8,
                        padding: "10px 12px",
                        background: "#f59e0b",
                        color: "white",
                        borderRadius: 10,
                        fontSize: 13,
                        fontWeight: 600,
                      }}
                    >
                      📣{" "}
                      {role.canClearMessage
                        ? "上の「確認する」を押してください。"
                        : "現場リーダー以上による確認が必要です。"}
                    </div>
                  )}
                </div>

                {/* 特記事項 */}
                <div
                  style={{
                    ...card,
                    background:
                      rep.note && !rep.noteChecked
                        ? "#fff1f2"
                        : rep.noteChecked
                        ? "#f0fdf4"
                        : "white",
                    border: `2px solid ${
                      rep.note && !rep.noteChecked ? "#e94560" : "#f0f0f0"
                    }`,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 10,
                    }}
                  >
                    <label style={{ ...lStyle, margin: 0 }}>
                      {rep.note && !rep.noteChecked
                        ? "🚨 特記事項（未確認）"
                        : "📌 特記事項"}
                    </label>
                    {rep.note &&
                      (role.canConfirmNote ? (
                        <button
                          onClick={() =>
                            upd(
                              selectedUser.id,
                              activeSession,
                              "noteChecked",
                              !rep.noteChecked
                            )
                          }
                          style={{
                            ...btnBase,
                            padding: "8px 14px",
                            background: rep.noteChecked ? "#22c55e" : "#e94560",
                            color: "white",
                            fontSize: 12,
                            minHeight: 44,
                          }}
                        >
                          {rep.noteChecked ? "✅ 確認済み" : "確認する"}
                        </button>
                      ) : (
                        <span
                          style={{
                            fontSize: 12,
                            color: "#6b7280",
                            fontWeight: 600,
                          }}
                        >
                          🔒 正社員のみ確認可
                        </span>
                      ))}
                  </div>
                  {isEdit ? (
                    <JapaneseTextarea
                      value={rep.note || ""}
                      onChange={(v) => {
                        upd(selectedUser.id, activeSession, "note", v);
                        if (!v)
                          upd(
                            selectedUser.id,
                            activeSession,
                            "noteChecked",
                            false
                          );
                      }}
                      placeholder="通常と異なる様子や引継ぎ事項を記入してください"
                      rows={4}
                      style={{ ...iStyle, resize: "vertical" }}
                    />
                  ) : (
                    <div style={{ ...roStyle, minHeight: 60 }}>
                      {rep.note || (
                        <span style={{ color: "#9ca3af" }}>特記事項なし</span>
                      )}
                    </div>
                  )}
                  {rep.note && !rep.noteChecked && (
                    <div
                      style={{
                        marginTop: 8,
                        padding: "10px 12px",
                        background: "#e94560",
                        color: "white",
                        borderRadius: 10,
                        fontSize: 13,
                        fontWeight: 600,
                      }}
                    >
                      🚨{" "}
                      {role.canConfirmNote
                        ? "上の「確認する」を押してください。"
                        : "正社員による確認が必要です。"}
                    </div>
                  )}
                </div>

                {/* 保存 */}
                {role.canEdit ? (
                  isEdit ? (
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 10,
                        paddingBottom: 24,
                      }}
                    >
                      {rep.savedAt && (
                        <div
                          style={{
                            textAlign: "center",
                            fontSize: 12,
                            color: "#6b7280",
                          }}
                        >
                          最終保存：{rep.savedBy} {rep.savedAt}
                        </div>
                      )}
                      <button
                        onClick={() =>
                          handleSave(selectedUser.id, activeSession)
                        }
                        style={{
                          ...btnBase,
                          padding: "16px",
                          background: savedFlash
                            ? "#22c55e"
                            : activeSession === "morning"
                            ? "#f59e0b"
                            : "#6366f1",
                          color: "white",
                          fontSize: 17,
                          minHeight: 54,
                        }}
                      >
                        {savedFlash
                          ? "✅ 保存しました！"
                          : `💾 ${
                              activeSession === "morning"
                                ? "朝の記録"
                                : "夜の記録"
                            }を保存`}
                      </button>
                      <button
                        onClick={() =>
                          setEditMode((p) => ({ ...p, [editKey]: false }))
                        }
                        style={{
                          ...btnBase,
                          padding: "14px",
                          border: "1.5px solid #d1d5db",
                          background: "white",
                          color: "#374151",
                          fontSize: 15,
                          minHeight: 50,
                        }}
                      >
                        キャンセル
                      </button>
                    </div>
                  ) : (
                    <div style={{ paddingBottom: 24 }}>
                      {rep.savedAt && (
                        <div
                          style={{
                            textAlign: "center",
                            fontSize: 12,
                            color: "#6b7280",
                            marginBottom: 8,
                          }}
                        >
                          ✅ 最終保存：{rep.savedBy} {rep.savedAt}
                        </div>
                      )}
                      <button
                        onClick={() =>
                          setEditMode((p) => ({ ...p, [editKey]: true }))
                        }
                        style={{
                          ...btnBase,
                          width: "100%",
                          padding: "15px",
                          border: "1.5px solid #d1d5db",
                          background: "white",
                          color: "#374151",
                          fontSize: 15,
                          minHeight: 50,
                        }}
                      >
                        ✏️ この記録を編集する
                      </button>
                    </div>
                  )
                ) : (
                  <div
                    style={{
                      padding: "14px",
                      background: "#f0fdf4",
                      border: "1px solid #86efac",
                      borderRadius: 14,
                      fontSize: 14,
                      color: "#166534",
                      textAlign: "center",
                      marginBottom: 24,
                    }}
                  >
                    👁️ 新人スタッフは閲覧のみです
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    );
  };

  // ============================================================
  // 印刷モーダル
  // ============================================================
  const PrintModal = () => {
    if (!printMode) return null;
    const { type, userId, date } = printMode;
    const user = USERS.find((u) => u.id === userId);
    const PrintRow = ({ label, value }) => (
      <tr>
        <td
          style={{
            padding: "6px 10px",
            background: "#f9fafb",
            fontWeight: 600,
            fontSize: 12,
            color: "#374151",
            width: 110,
            borderBottom: "1px solid #e5e7eb",
            verticalAlign: "top",
          }}
        >
          {label}
        </td>
        <td
          style={{
            padding: "6px 10px",
            fontSize: 12,
            color: "#1a1a2e",
            borderBottom: "1px solid #e5e7eb",
          }}
        >
          {value || <span style={{ color: "#9ca3af" }}>未記入</span>}
        </td>
      </tr>
    );
    const ReportBlock = ({ r, session, dateLabel }) => {
      const rep = r[session] || {};
      return (
        <div
          style={{
            marginBottom: 14,
            border: "1px solid #e5e7eb",
            borderRadius: 10,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              padding: "7px 12px",
              background: session === "morning" ? "#fef3c7" : "#ede9fe",
              fontWeight: 700,
              fontSize: 13,
              color: session === "morning" ? "#92400e" : "#4c1d95",
            }}
          >
            {dateLabel && <span style={{ marginRight: 8 }}>{dateLabel}</span>}
            {session === "morning" ? "🌅 朝の記録" : "🌙 夜の記録"}
            {rep.savedAt && (
              <span style={{ fontSize: 11, marginLeft: 8, fontWeight: 400 }}>
                保存：{rep.savedBy} {rep.savedAt}
              </span>
            )}
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <tbody>
              <PrintRow label="訪問時刻" value={rep.visitTime} />
              <PrintRow label="記入者" value={rep.writer} />
              <PrintRow label="体温" value={rep.temp ? `${rep.temp}℃` : ""} />
              <PrintRow label="体調" value={rep.condition} />
              <PrintRow
                label={
                  session === "morning" ? "本日の予定" : "実際に行ったこと"
                }
                value={session === "morning" ? rep.plan : rep.actual}
              />
              <PrintRow label="本日のご様子" value={rep.appearance} />
              {rep.message && <PrintRow label="伝達事項" value={rep.message} />}
              {rep.note && <PrintRow label="特記事項" value={rep.note} />}
            </tbody>
          </table>
        </div>
      );
    };
    return (
      <div
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,.6)",
          zIndex: 300,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 16,
        }}
      >
        <div
          style={{
            background: "white",
            borderRadius: 16,
            width: "100%",
            maxWidth: 560,
            maxHeight: "90vh",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div
            style={{
              padding: "14px 20px",
              borderBottom: "1px solid #e5e7eb",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexShrink: 0,
            }}
          >
            <div style={{ fontWeight: 700, fontSize: 16 }}>
              🖨️ 印刷プレビュー
            </div>
            <button
              onClick={() => setPrintMode(null)}
              style={{
                background: "#f3f4f6",
                border: "none",
                borderRadius: 8,
                padding: "10px 16px",
                cursor: "pointer",
                fontWeight: 700,
                fontSize: 14,
                minHeight: 44,
              }}
            >
              ✕ 閉じる
            </button>
          </div>
          <div style={{ overflowY: "auto", flex: 1, padding: 20 }}>
            <div
              style={{
                textAlign: "center",
                marginBottom: 16,
                padding: "12px",
                background: "#1a1a2e",
                borderRadius: 10,
                color: "white",
              }}
            >
              <div style={{ fontWeight: 700, fontSize: 16 }}>
                やさしい手 支援施設
              </div>
              {type === "day1" && (
                <div style={{ fontSize: 13, marginTop: 4, opacity: 0.8 }}>
                  {user?.name} さんの日報 ／ {date?.replace(/-/g, "/")}
                </div>
              )}
              {type === "month1" && (
                <div style={{ fontSize: 13, marginTop: 4, opacity: 0.8 }}>
                  {user?.name} さんの日報 ／ {calYear}年{calMonth + 1}月まとめ
                </div>
              )}
              {type === "dayAll" && (
                <div style={{ fontSize: 13, marginTop: 4, opacity: 0.8 }}>
                  全利用者の日報 ／ {date?.replace(/-/g, "/")}
                </div>
              )}
            </div>
            {type === "day1" && user && (
              <div>
                <div
                  style={{ fontWeight: 700, fontSize: 14, marginBottom: 10 }}
                >
                  {user.name} さん（{user.type} ／ 担当：{user.staff}）
                </div>
                <ReportBlock
                  r={getReports(date)[user.id] || makeEmptyReport()}
                  session="morning"
                />
                <ReportBlock
                  r={getReports(date)[user.id] || makeEmptyReport()}
                  session="night"
                />
              </div>
            )}
            {type === "month1" && user && (
              <div>
                <div
                  style={{ fontWeight: 700, fontSize: 14, marginBottom: 10 }}
                >
                  {user.name} さん ／ {calYear}年{calMonth + 1}月
                </div>
                {Object.keys(allReports)
                  .filter((dk) => {
                    const [y, m] = dk.split("-").map(Number);
                    return (
                      y === calYear &&
                      m === calMonth + 1 &&
                      allReports[dk][user.id]
                    );
                  })
                  .sort()
                  .map((dk) => {
                    const r = allReports[dk][user.id];
                    if (!r.morning.savedAt && !r.night.savedAt) return null;
                    return (
                      <div key={dk} style={{ marginBottom: 20 }}>
                        <div
                          style={{
                            fontWeight: 700,
                            fontSize: 13,
                            color: "#6366f1",
                            marginBottom: 6,
                            paddingBottom: 4,
                            borderBottom: "2px solid #e0e7ff",
                          }}
                        >
                          {dk.replace(/-/g, "/")}
                        </div>
                        {r.morning.savedAt && (
                          <ReportBlock r={r} session="morning" />
                        )}
                        {r.night.savedAt && (
                          <ReportBlock r={r} session="night" />
                        )}
                      </div>
                    );
                  })}
              </div>
            )}
            {type === "dayAll" && (
              <div>
                <div
                  style={{ fontWeight: 700, fontSize: 14, marginBottom: 10 }}
                >
                  全利用者 ／ {date?.replace(/-/g, "/")}
                </div>
                {USERS.map((u) => {
                  const r = getReports(date)[u.id] || makeEmptyReport();
                  return (
                    <div key={u.id} style={{ marginBottom: 24 }}>
                      <div
                        style={{
                          padding: "8px 12px",
                          background: "#1a1a2e",
                          color: "white",
                          borderRadius: "10px 10px 0 0",
                          fontWeight: 700,
                          fontSize: 13,
                        }}
                      >
                        {u.name}（{u.type} ／ 担当：{u.staff}）
                      </div>
                      <ReportBlock r={r} session="morning" />
                      <ReportBlock r={r} session="night" />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          <div
            style={{
              padding: "12px 20px",
              borderTop: "1px solid #e5e7eb",
              flexShrink: 0,
              background: "#f9fafb",
            }}
          >
            <div
              style={{
                fontSize: 12,
                color: "#374151",
                fontWeight: 600,
                marginBottom: 4,
              }}
            >
              📄 印刷・PDF保存の手順
            </div>
            <div style={{ fontSize: 11, color: "#6b7280", lineHeight: 1.7 }}>
              ① ブラウザ右上の「…」メニューを開く　② 「印刷」を選択　③
              送り先で「PDFに保存」を選ぶとPDFになります
            </div>
          </div>
        </div>
      </div>
    );
  };

  const alertBanners = [
    {
      list: USERS.filter((u) => {
        const r = getReports(selectedDate)[u.id];
        return (
          (isHealthAlert(r?.morning) && !r?.morning?.healthAlertCleared) ||
          (isHealthAlert(r?.night) && !r?.night?.healthAlertCleared)
        );
      }),
      color: "#be123c",
      bg: "#fff1f2",
      border: "#fda4af",
      icon: "🌡️",
      label: "体調アラート",
    },
    {
      list: USERS.filter((u) => {
        const r = getReports(selectedDate)[u.id];
        return (
          (r?.morning?.noAnswer && !r?.morning?.noAnswerCleared) ||
          (r?.night?.noAnswer && !r?.night?.noAnswerCleared)
        );
      }),
      color: "#7c3aed",
      bg: "#f5f3ff",
      border: "#c4b5fd",
      icon: "🔔",
      label: "応答無し",
    },
    {
      list: USERS.filter((u) => {
        const r = getReports(selectedDate)[u.id];
        return (
          (r?.morning?.message && !r?.morning?.messageChecked) ||
          (r?.night?.message && !r?.night?.messageChecked)
        );
      }),
      color: "#b45309",
      bg: "#fffbeb",
      border: "#fcd34d",
      icon: "📣",
      label: "未確認の伝達事項",
    },
    {
      list: USERS.filter((u) => {
        const r = getReports(selectedDate)[u.id];
        return (
          (r?.morning?.note && !r?.morning?.noteChecked) ||
          (r?.night?.note && !r?.night?.noteChecked)
        );
      }),
      color: "#9f1239",
      bg: "#fff1f2",
      border: "#e94560",
      icon: "🚨",
      label: "未確認の特記事項",
    },
    {
      list: USERS.filter((u) => userStatuses[u.id] === "LINE巡回"),
      color: "#06C755",
      bg: "#dcfce7",
      border: "#06C755",
      icon: "📱",
      label: "LINE巡回が必要な利用者",
    },
  ];
  const totalAlerts = alertBanners.reduce((s, b) => s + b.list.length, 0);

  return (
    <div
      style={{
        fontFamily: "'Noto Sans JP',sans-serif",
        height: "100dvh",
        background: "#f0f4f8",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <header
        style={{
          background: "linear-gradient(135deg,#1a1a2e,#16213e)",
          color: "white",
          padding: "0 14px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: 54,
          boxShadow: "0 2px 10px rgba(0,0,0,.3)",
          flexShrink: 0,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 20 }}>🌸</span>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700 }}>
              やさしい手 支援システム
            </div>
            <div style={{ fontSize: 10, opacity: 0.6 }}>日報管理</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {totalAlerts > 0 && mainScreen === "report" && (
            <div
              style={{
                background: "#e94560",
                color: "white",
                borderRadius: 12,
                padding: "3px 10px",
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              🚨{totalAlerts}件
            </div>
          )}
          <select
            value={currentRole}
            onChange={(e) => {
              setCurrentRole(e.target.value);
              setEditMode({});
            }}
            style={{
              background: role.badge,
              color: "white",
              border: "none",
              borderRadius: 20,
              padding: "8px 10px",
              fontSize: 12,
              cursor: "pointer",
              fontWeight: 600,
              minHeight: 44,
              WebkitAppearance: "none",
            }}
          >
            {Object.entries(ROLES).map(([k, r]) => (
              <option key={k} value={k}>
                {r.label}
              </option>
            ))}
          </select>
        </div>
      </header>

      <div
        style={{
          background: "white",
          borderBottom: "1px solid #e5e7eb",
          padding: "6px 14px",
          display: "flex",
          gap: 6,
          flexShrink: 0,
        }}
      >
        <button
          onClick={() => setMainScreen("calendar")}
          style={{
            flex: 1,
            padding: "11px",
            borderRadius: 10,
            border: "none",
            cursor: "pointer",
            fontSize: 13,
            fontWeight: 700,
            background: mainScreen === "calendar" ? "#6366f1" : "#f3f4f6",
            color: mainScreen === "calendar" ? "white" : "#6b7280",
            minHeight: 46,
            WebkitTapHighlightColor: "transparent",
          }}
        >
          📆 カレンダー
        </button>
        <button
          onClick={() => {
            setMainScreen("report");
            setMobileScreen("list");
          }}
          style={{
            flex: 1,
            padding: "11px",
            borderRadius: 10,
            border: "none",
            cursor: "pointer",
            fontSize: 13,
            fontWeight: 700,
            background: mainScreen === "report" ? "#1a1a2e" : "#f3f4f6",
            color: mainScreen === "report" ? "white" : "#6b7280",
            minHeight: 46,
            WebkitTapHighlightColor: "transparent",
          }}
        >
          📝 日報{" "}
          {selectedDate && (
            <span style={{ fontSize: 11, opacity: 0.8 }}>
              ({selectedDate.slice(5).replace("-", "/")})
            </span>
          )}
        </button>
      </div>

      <div
        style={{
          background: role.badge,
          color: "white",
          padding: "5px 14px",
          fontSize: 11,
          flexShrink: 0,
        }}
      >
        🔐 <b>{role.label}</b> ／ {role.canEdit ? "✅ 編集可" : "👁️ 閲覧のみ"}{" "}
        ／ {role.canClearHealth ? "✅ 体調解除可" : "🔒 体調解除は正社員のみ"}
      </div>

      {mainScreen === "report" &&
        alertBanners.map(
          ({ list, color, bg, border, icon, label }) =>
            list.length > 0 && (
              <div
                key={label}
                style={{
                  background: bg,
                  borderBottom: `1.5px solid ${border}`,
                  padding: "6px 14px",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  flexShrink: 0,
                  flexWrap: "wrap",
                }}
              >
                <span>{icon}</span>
                <span style={{ fontSize: 12, color, fontWeight: 600 }}>
                  {label}：
                </span>
                {list.map((u) => (
                  <span
                    key={u.id}
                    onClick={() => {
                      setSelectedUser(u);
                      setMobileScreen("detail");
                    }}
                    style={{
                      background: color,
                      color: "white",
                      borderRadius: 12,
                      padding: "4px 10px",
                      fontSize: 11,
                      cursor: "pointer",
                      fontWeight: 600,
                      minHeight: 32,
                      display: "inline-flex",
                      alignItems: "center",
                    }}
                  >
                    {u.name}
                  </span>
                ))}
              </div>
            )
        )}

      <div style={{ flex: 1, overflow: "hidden", display: "flex" }}>
        {mainScreen === "calendar" ? (
          <div
            style={{
              width: "100%",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <CalendarScreen />
          </div>
        ) : isMobile ? (
          mobileScreen === "list" ? (
            <div
              style={{
                width: "100%",
                background: "white",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <UserList />
            </div>
          ) : (
            <div
              style={{
                width: "100%",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <ReportForm />
            </div>
          )
        ) : (
          <>
            <div
              style={{
                width: 230,
                background: "white",
                borderRight: "1px solid #e5e7eb",
                flexShrink: 0,
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <UserList />
            </div>
            <div
              style={{
                flex: 1,
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <ReportForm />
            </div>
          </>
        )}
      </div>
      <PrintModal />
    </div>
  );
}
