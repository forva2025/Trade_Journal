import {
  ArrowUpRight, BarChart3, BookOpen, CalendarDays, ChevronDown, CircleDollarSign,
  FlaskConical, LayoutDashboard, Menu, Plus, Search, Settings, Target, TrendingUp, X,
} from 'lucide-react';
import { useState } from 'react';

const navItems = [
  { icon: LayoutDashboard, label: 'Overview', active: true },
  { icon: CalendarDays, label: 'Daily journal' },
  { icon: BarChart3, label: 'Trades' },
  { icon: BookOpen, label: 'Notebook' },
  { icon: TrendingUp, label: 'Reports' },
  { icon: Target, label: 'Playbooks' },
];

const stats = [
  { label: 'Net P&L', value: '$12,480.60', delta: '+18.4%', tone: 'positive' },
  { label: 'Win rate', value: '68.2%', delta: '+4.2%', tone: 'positive' },
  { label: 'Profit factor', value: '2.41', delta: '+0.16', tone: 'positive' },
  { label: 'Avg. winner', value: '$482.20', delta: '1.8R', tone: 'neutral' },
];

const recentTrades = [
  { symbol: 'NVDA', setup: 'Opening drive', time: '10:42 AM', pnl: '+$840.20', result: 'win' },
  { symbol: 'ES', setup: 'VWAP reclaim', time: '9:58 AM', pnl: '+$512.00', result: 'win' },
  { symbol: 'AAPL', setup: 'Failed breakout', time: '9:41 AM', pnl: '-$185.40', result: 'loss' },
  { symbol: 'TSLA', setup: 'Trend pullback', time: 'Yesterday', pnl: '+$326.80', result: 'win' },
];

function Logo() {
  return <div className="brand"><div className="brand-mark"><TrendingUp size={18} strokeWidth={2.5} /></div><span>Ledgerly</span></div>;
}

export function App() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="app-shell">
      <aside className={menuOpen ? 'sidebar open' : 'sidebar'}>
        <div className="sidebar-top"><Logo /><button className="icon-button mobile-only" onClick={() => setMenuOpen(false)} aria-label="Close navigation"><X size={20} /></button></div>
        <p className="nav-heading">Journal</p>
        <nav aria-label="Primary navigation">
          {navItems.map(({ icon: Icon, label, active }) => <button className={active ? 'nav-item active' : 'nav-item'} key={label}><Icon size={18} /><span>{label}</span></button>)}
        </nav>
        <p className="nav-heading section-gap">Practice</p>
        <nav><button className="nav-item"><FlaskConical size={18} /><span>Backtesting</span><span className="pill">Soon</span></button></nav>
        <div className="sidebar-footer">
          <button className="nav-item"><Settings size={18} /><span>Settings</span></button>
          <button className="profile-card"><span className="avatar">JD</span><span><strong>Jordan Davis</strong><small>Personal workspace</small></span><ChevronDown size={16} /></button>
        </div>
      </aside>

      {menuOpen && <button className="scrim" onClick={() => setMenuOpen(false)} aria-label="Close navigation overlay" />}

      <main>
        <header className="topbar">
          <button className="icon-button mobile-only" onClick={() => setMenuOpen(true)} aria-label="Open navigation"><Menu size={21} /></button>
          <div className="search"><Search size={17} /><span>Search trades, notes, or tags…</span><kbd>⌘ K</kbd></div>
          <button className="account-filter"><span className="status-dot" />All accounts<ChevronDown size={15} /></button>
          <button className="primary-button"><Plus size={17} />Add trade</button>
        </header>

        <div className="content">
          <section className="welcome-row">
            <div><p className="eyebrow">Thursday, December 11</p><h1>Good morning, Jordan.</h1><p>Build consistency one reviewed trade at a time.</p></div>
            <button className="secondary-button"><CalendarDays size={17} />Start my day</button>
          </section>

          <section className="stats-grid" aria-label="Performance overview">
            {stats.map((stat) => <article className="stat-card" key={stat.label}><div className="stat-label"><span>{stat.label}</span><CircleDollarSign size={17} /></div><strong>{stat.value}</strong><span className={`delta ${stat.tone}`}>{stat.delta} <small>vs last period</small></span></article>)}
          </section>

          <section className="dashboard-grid">
            <article className="panel performance-panel">
              <div className="panel-header"><div><h2>Performance</h2><p>Net cumulative P&L</p></div><button className="text-button">Last 30 days<ChevronDown size={14} /></button></div>
              <div className="chart-summary"><strong>$12,480.60</strong><span>+$1,942 this month</span></div>
              <div className="chart"><svg viewBox="0 0 800 220" role="img" aria-label="Cumulative profit trending upward"><defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#7c6cf6" stopOpacity=".35"/><stop offset="100%" stopColor="#7c6cf6" stopOpacity="0"/></linearGradient></defs><path className="grid-line" d="M0 30H800M0 95H800M0 160H800"/><path className="area" d="M0 190 C70 175,90 185,150 152 S235 170,285 126 S370 138,420 95 S505 112,560 72 S650 92,705 48 S760 54,800 20 V220 H0Z"/><path className="line" d="M0 190 C70 175,90 185,150 152 S235 170,285 126 S370 138,420 95 S505 112,560 72 S650 92,705 48 S760 54,800 20"/></svg></div>
              <div className="chart-labels"><span>Nov 12</span><span>Nov 19</span><span>Nov 26</span><span>Dec 3</span><span>Dec 10</span></div>
            </article>

            <article className="panel consistency-panel">
              <div className="panel-header"><div><h2>Consistency</h2><p>Daily rule adherence</p></div><button className="more-button">•••</button></div>
              <div className="ring-wrap"><div className="ring"><div><strong>82%</strong><span>this month</span></div></div></div>
              <div className="rule-list"><div><span><i className="legend violet"/>Followed my stop</span><strong>92%</strong></div><div><span><i className="legend aqua"/>Waited for confirmation</span><strong>78%</strong></div><div><span><i className="legend slate"/>Max three trades</span><strong>76%</strong></div></div>
            </article>
          </section>

          <section className="panel trades-panel">
            <div className="panel-header"><div><h2>Recent trades</h2><p>Your latest executions and reviews</p></div><button className="text-link">View all <ArrowUpRight size={15}/></button></div>
            <div className="trade-table"><div className="trade-row trade-head"><span>Symbol</span><span>Setup</span><span>Time</span><span>Result</span></div>{recentTrades.map((trade) => <div className="trade-row" key={`${trade.symbol}-${trade.time}`}><span className="symbol"><i>{trade.symbol.slice(0, 1)}</i><strong>{trade.symbol}</strong></span><span>{trade.setup}</span><span>{trade.time}</span><span className={trade.result}>{trade.pnl}</span></div>)}</div>
          </section>
        </div>
      </main>
    </div>
  );
}
