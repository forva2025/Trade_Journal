import {
  ArrowUpRight, BarChart3, BookOpen, CalendarDays, Check, ChevronDown,
  CircleDollarSign, FlaskConical, LayoutDashboard, Menu, Plus,
  Search, Settings, Target, TrendingUp, X,
} from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';

type View = 'Overview' | 'Daily journal' | 'Trades' | 'Notebook' | 'Reports' | 'Playbooks' | 'Backtesting' | 'Settings';
type Trade = { id: string; symbol: string; setup: string; account: string; time: string; pnl: number; result: 'win' | 'loss'; notes: string };

const seedTrades: Trade[] = [
  { id: '1', symbol: 'NVDA', setup: 'Opening drive', account: 'Main account', time: '10:42 AM', pnl: 840.2, result: 'win', notes: 'Waited for the opening range and respected the stop.' },
  { id: '2', symbol: 'ES', setup: 'VWAP reclaim', account: 'Futures account', time: '9:58 AM', pnl: 512, result: 'win', notes: 'Clean reclaim with strong breadth.' },
  { id: '3', symbol: 'AAPL', setup: 'Failed breakout', account: 'Main account', time: '9:41 AM', pnl: -185.4, result: 'loss', notes: 'Entered early; confirmation was missing.' },
  { id: '4', symbol: 'TSLA', setup: 'Trend pullback', account: 'Main account', time: 'Yesterday', pnl: 326.8, result: 'win', notes: 'Good patience and controlled size.' },
];
const views: { icon: typeof LayoutDashboard; label: View }[] = [
  { icon: LayoutDashboard, label: 'Overview' }, { icon: CalendarDays, label: 'Daily journal' },
  { icon: BarChart3, label: 'Trades' }, { icon: BookOpen, label: 'Notebook' },
  { icon: TrendingUp, label: 'Reports' }, { icon: Target, label: 'Playbooks' },
];
const accounts = ['All accounts', 'Main account', 'Futures account'];
const money = (value: number) => `${value >= 0 ? '+' : '-'}$${Math.abs(value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function Logo() {
  return <div className="brand"><div className="brand-mark"><TrendingUp size={18} strokeWidth={2.5} /></div><span>Ledgerly</span></div>;
}

export function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [view, setView] = useState<View>('Overview');
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [account, setAccount] = useState('All accounts');
  const [accountOpen, setAccountOpen] = useState(false);
  const [period, setPeriod] = useState('Last 30 days');
  const [periodOpen, setPeriodOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [dayOpen, setDayOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null);
  const [toast, setToast] = useState('');
  const [trades, setTrades] = useState<Trade[]>(() => {
    try { return JSON.parse(localStorage.getItem('ledgerly-demo-trades') ?? '') as Trade[]; } catch { return seedTrades; }
  });

  useEffect(() => localStorage.setItem('ledgerly-demo-trades', JSON.stringify(trades)), [trades]);
  useEffect(() => { if (!toast) return; const id = window.setTimeout(() => setToast(''), 2600); return () => window.clearTimeout(id); }, [toast]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); setSearchOpen(true); }
      if (event.key === 'Escape') { setSearchOpen(false); setAddOpen(false); setDayOpen(false); setSelectedTrade(null); }
    };
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey);
  }, []);

  const visibleTrades = useMemo(() => trades.filter((trade) => {
    const matchesAccount = account === 'All accounts' || trade.account === account;
    const haystack = `${trade.symbol} ${trade.setup} ${trade.notes}`.toLowerCase();
    return matchesAccount && haystack.includes(query.toLowerCase());
  }), [account, query, trades]);
  const net = visibleTrades.reduce((sum, trade) => sum + trade.pnl, 0);
  const winners = visibleTrades.filter((trade) => trade.pnl > 0);
  const losses = visibleTrades.filter((trade) => trade.pnl < 0);
  const winRate = visibleTrades.length ? (winners.length / visibleTrades.length) * 100 : 0;
  const grossWin = winners.reduce((sum, trade) => sum + trade.pnl, 0);
  const grossLoss = Math.abs(losses.reduce((sum, trade) => sum + trade.pnl, 0));
  const profitFactor = grossLoss ? grossWin / grossLoss : grossWin ? grossWin : 0;
  const avgWinner = winners.length ? grossWin / winners.length : 0;

  const navigate = (next: View) => { setView(next); setMenuOpen(false); setProfileOpen(false); };
  const addTrade = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const pnl = Number(form.get('pnl'));
    const trade: Trade = {
      id: crypto.randomUUID(), symbol: String(form.get('symbol')).toUpperCase(), setup: String(form.get('setup')),
      account: String(form.get('account')), time: 'Just now', pnl, result: pnl >= 0 ? 'win' : 'loss', notes: String(form.get('notes') ?? ''),
    };
    setTrades((current) => [trade, ...current]); setAddOpen(false); setToast(`${trade.symbol} trade added`); event.currentTarget.reset();
  };

  return (
    <div className="app-shell">
      <aside className={menuOpen ? 'sidebar open' : 'sidebar'}>
        <div className="sidebar-top"><Logo /><button className="icon-button mobile-only" onClick={() => setMenuOpen(false)} aria-label="Close navigation"><X size={20} /></button></div>
        <p className="nav-heading">Journal</p>
        <nav aria-label="Primary navigation">{views.map(({ icon: Icon, label }) => <button className={view === label ? 'nav-item active' : 'nav-item'} key={label} onClick={() => navigate(label)}><Icon size={18} /><span>{label}</span></button>)}</nav>
        <p className="nav-heading section-gap">Practice</p>
        <nav><button className={view === 'Backtesting' ? 'nav-item active' : 'nav-item'} onClick={() => navigate('Backtesting')}><FlaskConical size={18} /><span>Backtesting</span><span className="pill">Beta</span></button></nav>
        <div className="sidebar-footer">
          <button className={view === 'Settings' ? 'nav-item active' : 'nav-item'} onClick={() => navigate('Settings')}><Settings size={18} /><span>Settings</span></button>
          <div className="profile-wrap">
            <button className="profile-card" onClick={() => setProfileOpen((open) => !open)} aria-expanded={profileOpen}><span className="avatar">JD</span><span><strong>Jordan Davis</strong><small>Personal workspace</small></span><ChevronDown size={16} /></button>
            {profileOpen && <div className="profile-menu"><button onClick={() => navigate('Settings')}>Workspace settings</button><button onClick={() => setToast('Demo session is local—nothing to sign out of')}>Sign out</button></div>}
          </div>
        </div>
      </aside>
      {menuOpen && <button className="scrim" onClick={() => setMenuOpen(false)} aria-label="Close navigation overlay" />}

      <main>
        <header className="topbar">
          <button className="icon-button mobile-only" onClick={() => setMenuOpen(true)} aria-label="Open navigation"><Menu size={21} /></button>
          <button className="search" onClick={() => setSearchOpen(true)}><Search size={17} /><span>Search trades, notes, or tags…</span><kbd>Ctrl K</kbd></button>
          <div className="dropdown-wrap account-filter-wrap">
            <button className="account-filter" onClick={() => setAccountOpen((open) => !open)} aria-expanded={accountOpen}><span className="status-dot" />{account}<ChevronDown size={15} /></button>
            {accountOpen && <div className="dropdown-menu">{accounts.map((name) => <button className={account === name ? 'selected' : ''} key={name} onClick={() => { setAccount(name); setAccountOpen(false); }}>{account === name && <Check size={14} />}{name}</button>)}</div>}
          </div>
          <button className="primary-button" onClick={() => setAddOpen(true)}><Plus size={17} />Add trade</button>
        </header>

        <div className="content">
          {view === 'Overview' && <>
            <section className="welcome-row"><div><p className="eyebrow">Thursday, December 11</p><h1>Good morning, Jordan.</h1><p>Build consistency one reviewed trade at a time.</p></div><button className="secondary-button" onClick={() => setDayOpen(true)}><CalendarDays size={17} />Start my day</button></section>
            <section className="stats-grid" aria-label="Performance overview">
              {[
                ['Net P&L', money(net), `${visibleTrades.length} trades`, 'positive'],
                ['Win rate', `${winRate.toFixed(1)}%`, `${winners.length} winners`, 'positive'],
                ['Profit factor', profitFactor.toFixed(2), `${losses.length} losses`, 'positive'],
                ['Avg. winner', money(avgWinner), 'Live calculation', 'neutral'],
              ].map(([label, value, delta, tone]) => <article className="stat-card" key={label}><div className="stat-label"><span>{label}</span><CircleDollarSign size={17} /></div><strong>{value}</strong><span className={`delta ${tone}`}>{delta} <small>in selection</small></span></article>)}
            </section>
            <section className="dashboard-grid">
              <article className="panel performance-panel">
                <div className="panel-header"><div><h2>Performance</h2><p>Net cumulative P&L</p></div><div className="dropdown-wrap"><button className="text-button" onClick={() => setPeriodOpen((open) => !open)}>{period}<ChevronDown size={14} /></button>{periodOpen && <div className="dropdown-menu period-menu">{['Last 7 days', 'Last 30 days', 'Last 90 days', 'All time'].map((item) => <button key={item} onClick={() => { setPeriod(item); setPeriodOpen(false); }}>{item}</button>)}</div>}</div></div>
                <div className="chart-summary"><strong>{money(net)}</strong><span>{period}</span></div>
                <div className="chart"><svg viewBox="0 0 800 220" role="img" aria-label="Cumulative profit trending upward"><defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#7c6cf6" stopOpacity=".35"/><stop offset="100%" stopColor="#7c6cf6" stopOpacity="0"/></linearGradient></defs><path className="grid-line" d="M0 30H800M0 95H800M0 160H800"/><path className="area" d="M0 190 C70 175,90 185,150 152 S235 170,285 126 S370 138,420 95 S505 112,560 72 S650 92,705 48 S760 54,800 20 V220 H0Z"/><path className="line" d="M0 190 C70 175,90 185,150 152 S235 170,285 126 S370 138,420 95 S505 112,560 72 S650 92,705 48 S760 54,800 20"/></svg></div>
                <div className="chart-labels"><span>Nov 12</span><span>Nov 19</span><span>Nov 26</span><span>Dec 3</span><span>Dec 10</span></div>
              </article>
              <article className="panel consistency-panel"><div className="panel-header"><div><h2>Consistency</h2><p>Daily rule adherence</p></div><button className="more-button" onClick={() => navigate('Daily journal')} aria-label="Open daily journal">•••</button></div><div className="ring-wrap"><div className="ring"><div><strong>82%</strong><span>this month</span></div></div></div><div className="rule-list"><div><span><i className="legend violet"/>Followed my stop</span><strong>92%</strong></div><div><span><i className="legend aqua"/>Waited for confirmation</span><strong>78%</strong></div><div><span><i className="legend slate"/>Max three trades</span><strong>76%</strong></div></div></article>
            </section>
            <section className="panel trades-panel"><div className="panel-header"><div><h2>Recent trades</h2><p>Your latest executions and reviews</p></div><button className="text-link" onClick={() => navigate('Trades')}>View all <ArrowUpRight size={15}/></button></div><TradeTable trades={visibleTrades.slice(0, 4)} onSelect={setSelectedTrade} /></section>
          </>}
          {view === 'Trades' && <><PageTitle title="Trades" subtitle={`${visibleTrades.length} executions across ${account.toLowerCase()}`} action={() => setAddOpen(true)} /><section className="panel"><TradeTable trades={visibleTrades} onSelect={setSelectedTrade} /></section></>}
          {view === 'Daily journal' && <DailyJournal onSave={() => setToast('Daily journal saved')} />}
          {view === 'Notebook' && <Notebook onSave={() => setToast('Note saved')} />}
          {view === 'Reports' && <Reports trades={visibleTrades} />}
          {view === 'Playbooks' && <EmptyView icon={<Target size={28}/>} title="Playbooks" copy="Document your best setups and turn repeatable ideas into rules." button="Create playbook" onClick={() => setToast('Playbook builder is ready for backend integration')} />}
          {view === 'Backtesting' && <EmptyView icon={<FlaskConical size={28}/>} title="Backtesting lab" copy="Record hypotheses and compare historical outcomes before risking capital." button="New backtest" onClick={() => setToast('Backtesting workspace created')} />}
          {view === 'Settings' && <SettingsView onSave={() => setToast('Settings saved')} />}
        </div>
      </main>

      {searchOpen && <Modal title="Search journal" onClose={() => setSearchOpen(false)} wide><div className="modal-search"><Search size={18}/><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search symbol, setup, or note" /></div><div className="search-results">{visibleTrades.length ? visibleTrades.map((trade) => <button key={trade.id} onClick={() => { setSelectedTrade(trade); setSearchOpen(false); }}><strong>{trade.symbol}</strong><span>{trade.setup}</span><em className={trade.result}>{money(trade.pnl)}</em></button>) : <p>No matching trades.</p>}</div></Modal>}
      {addOpen && <Modal title="Add trade" onClose={() => setAddOpen(false)}><form className="trade-form" onSubmit={addTrade}><label>Symbol<input name="symbol" required placeholder="e.g. NVDA" /></label><label>Setup<input name="setup" required placeholder="e.g. Opening drive" /></label><label>Account<select name="account">{accounts.slice(1).map((item) => <option key={item}>{item}</option>)}</select></label><label>Net P&L<input name="pnl" required type="number" step="0.01" placeholder="Use - for a loss" /></label><label className="full-field">Review notes<textarea name="notes" rows={4} placeholder="What went well? What will you change?" /></label><div className="modal-actions full-field"><button type="button" className="secondary-button" onClick={() => setAddOpen(false)}>Cancel</button><button className="primary-button" type="submit">Save trade</button></div></form></Modal>}
      {dayOpen && <Modal title="Start my trading day" onClose={() => setDayOpen(false)}><div className="day-plan"><p>Use this quick checklist before placing a trade.</p>{['Review today’s economic calendar', 'Define maximum daily loss', 'Write down A+ setups', 'Commit to waiting for confirmation'].map((item) => <label key={item}><input type="checkbox" />{item}</label>)}<button className="primary-button" onClick={() => { setDayOpen(false); setToast('Pre-market plan completed'); }}>Complete plan</button></div></Modal>}
      {selectedTrade && <Modal title={`${selectedTrade.symbol} trade`} onClose={() => setSelectedTrade(null)}><div className="trade-detail"><span className={`result-badge ${selectedTrade.result}`}>{money(selectedTrade.pnl)}</span><dl><div><dt>Setup</dt><dd>{selectedTrade.setup}</dd></div><div><dt>Account</dt><dd>{selectedTrade.account}</dd></div><div><dt>Executed</dt><dd>{selectedTrade.time}</dd></div></dl><h3>Review</h3><p>{selectedTrade.notes || 'No review notes yet.'}</p><button className="danger-button" onClick={() => { setTrades((current) => current.filter((trade) => trade.id !== selectedTrade.id)); setSelectedTrade(null); setToast('Trade deleted'); }}>Delete trade</button></div></Modal>}
      {toast && <div className="toast" role="status"><Check size={16}/>{toast}</div>}
    </div>
  );
}

function PageTitle({ title, subtitle, action }: { title: string; subtitle: string; action?: () => void }) {
  return <section className="page-title"><div><div><h1>{title}</h1><p>{subtitle}</p></div></div>{action && <button className="primary-button" onClick={action}><Plus size={17}/>Add trade</button>}</section>;
}

function TradeTable({ trades, onSelect }: { trades: Trade[]; onSelect: (trade: Trade) => void }) {
  return <div className="trade-table"><div className="trade-row trade-head"><span>Symbol</span><span>Setup</span><span>Time</span><span>Result</span></div>{trades.length ? trades.map((trade) => <button className="trade-row trade-row-button" key={trade.id} onClick={() => onSelect(trade)}><span className="symbol"><i>{trade.symbol.slice(0, 1)}</i><strong>{trade.symbol}</strong></span><span>{trade.setup}</span><span>{trade.time}</span><span className={trade.result}>{money(trade.pnl)}</span></button>) : <p className="empty-row">No trades match these filters.</p>}</div>;
}

function Modal({ title, children, onClose, wide = false }: { title: string; children: ReactNode; onClose: () => void; wide?: boolean }) {
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section className={wide ? 'modal modal-wide' : 'modal'} role="dialog" aria-modal="true" aria-label={title}><header><h2>{title}</h2><button className="icon-button" onClick={onClose} aria-label="Close"><X size={19}/></button></header>{children}</section></div>;
}

function DailyJournal({ onSave }: { onSave: () => void }) {
  return <><PageTitle title="Daily journal" subtitle="Plan, review, and improve deliberately"/><form className="panel journal-form" onSubmit={(event) => { event.preventDefault(); onSave(); }}><div className="journal-grid"><label>Today’s focus<textarea rows={5} defaultValue="Only take confirmed A+ setups. Protect the downside." /></label><label>End-of-day review<textarea rows={5} placeholder="What did you learn today?" /></label></div><div className="check-grid">{['Followed my stop', 'Waited for confirmation', 'Stayed within three trades'].map((item) => <label key={item}><input type="checkbox" />{item}</label>)}</div><button className="primary-button">Save journal</button></form></>;
}

function Notebook({ onSave }: { onSave: () => void }) {
  return <><PageTitle title="Notebook" subtitle="Capture observations before they disappear"/><section className="notebook-grid"><form className="panel note-editor" onSubmit={(event) => { event.preventDefault(); onSave(); }}><input defaultValue="Market observations" aria-label="Note title"/><textarea rows={13} defaultValue="Strong relative strength has been more reliable after the first 15 minutes. Avoid anticipating the reclaim." aria-label="Note content"/><button className="primary-button"><BookOpen size={16}/>Save note</button></form><aside className="panel note-list"><h2>Recent notes</h2>{['Market observations', 'Weekly review', 'Risk reminders'].map((note, index) => <button key={note}><strong>{note}</strong><span>{index + 1} day{index ? 's' : ''} ago</span></button>)}</aside></section></>;
}

function Reports({ trades }: { trades: Trade[] }) {
  const setups = Object.entries(trades.reduce<Record<string, number>>((result, trade) => ({ ...result, [trade.setup]: (result[trade.setup] ?? 0) + trade.pnl }), {})).sort((a, b) => b[1] - a[1]);
  return <><PageTitle title="Reports" subtitle="Find the patterns behind your performance"/><section className="reports-grid"><article className="panel insight-card"><span>Best-performing setup</span><strong>{setups[0]?.[0] ?? 'No data yet'}</strong><em>{setups[0] ? money(setups[0][1]) : '$0.00'} total P&L</em></article><article className="panel insight-card"><span>Reviewed trades</span><strong>{trades.filter((trade) => trade.notes).length}</strong><em>of {trades.length} executions</em></article></section><section className="panel report-list"><h2>Setup performance</h2>{setups.map(([setup, pnl]) => <div key={setup}><span>{setup}</span><strong className={pnl >= 0 ? 'win' : 'loss'}>{money(pnl)}</strong></div>)}</section></>;
}

function SettingsView({ onSave }: { onSave: () => void }) {
  return <><PageTitle title="Settings" subtitle="Manage your workspace defaults"/><form className="panel settings-form" onSubmit={(event) => { event.preventDefault(); onSave(); }}><label>Display name<input defaultValue="Jordan Davis" /></label><label>Base currency<select defaultValue="USD"><option>USD</option><option>EUR</option><option>GBP</option></select></label><label className="toggle-row"><input type="checkbox" defaultChecked/><span><strong>Daily review reminders</strong><small>Show a reminder when today’s journal is incomplete.</small></span></label><button className="primary-button">Save settings</button></form></>;
}

function EmptyView({ icon, title, copy, button, onClick }: { icon: ReactNode; title: string; copy: string; button: string; onClick: () => void }) {
  return <section className="panel empty-view"><div>{icon}</div><h1>{title}</h1><p>{copy}</p><button className="primary-button" onClick={onClick}><Plus size={17}/>{button}</button></section>;
}
