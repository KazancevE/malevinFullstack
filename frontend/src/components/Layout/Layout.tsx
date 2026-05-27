import { NavLink, Outlet } from 'react-router-dom';
import styles from './Layout.module.css';

export const Layout = () => (
  <div className={styles.page}>
    <header className={styles.header}>
      <div className={styles.brand}>
        <span className={styles.logo}>ЖР</span>
        <div>
          <h1>Журнал работ</h1>
          <p>Учёт выполненных работ на объекте</p>
        </div>
      </div>
      <nav className={styles.nav}>
        <NavLink
          to="/journal"
          className={({ isActive }) =>
            isActive ? `${styles.link} ${styles.linkActive}` : styles.link
          }
        >
          Журнал
        </NavLink>
        <NavLink
          to="/work-types"
          className={({ isActive }) =>
            isActive ? `${styles.link} ${styles.linkActive}` : styles.link
          }
        >
          Справочник видов работ
        </NavLink>
      </nav>
    </header>
    <main className={styles.main}>
      <Outlet />
    </main>
  </div>
);
