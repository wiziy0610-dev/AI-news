type HeaderProps = {
  selectedMenu: string;
  onSelectMenu: (menu: string) => void;
};

export default function Header({ selectedMenu, onSelectMenu }: HeaderProps) {
  const menus = ["Home", "부동산", "인프라", "리츠", "PE", "해외"];

  return (
    <header
      style={{
        borderBottom: "1px solid #e5e7eb",
        backgroundColor: "#ffffff",
      }}
    >
      <div
        style={{
          maxWidth: "1100px",
          margin: "0 auto",
          padding: "28px 20px 18px",
        }}
      >
        <h1
          style={{
            fontSize: "36px",
            fontWeight: 800,
            margin: 0,
            color: "#111827",
          }}
        >
          AI News
        </h1>

        <nav style={{ marginTop: "16px" }}>
          <ul
            style={{
              display: "flex",
              gap: "24px",
              listStyle: "none",
              padding: 0,
              margin: 0,
              fontSize: "16px",
              fontWeight: 500,
              color: "#374151",
              flexWrap: "wrap",
            }}
          >
            {menus.map((menu) => {
              const isActive = selectedMenu === menu;

              return (
                <li
                  key={menu}
                  onClick={() => onSelectMenu(menu)}
                  style={{
                    cursor: "pointer",
                    color: isActive ? "#2563eb" : "#374151",
                    fontWeight: isActive ? 700 : 500,
                    borderBottom: isActive ? "2px solid #2563eb" : "2px solid transparent",
                    paddingBottom: "6px",
                  }}
                >
                  {menu}
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}