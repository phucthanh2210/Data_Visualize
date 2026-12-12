import { useEffect, useMemo, useState } from 'react'
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Braces,
  Building2,
  Check,
  ChevronDown,
  CircleHelp,
  Database,
  ExternalLink,
  FileSpreadsheet,
  GraduationCap,
  LayoutDashboard,
  Menu,
  Search,
  ShieldCheck,
  Sparkles,
  Workflow,
  X,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import './App.css'

type Indicator = {
  id: string
  year: number | null
  topic: string
  indicator: string
  value: number | null
  unit: string
  population: string
  scope: string
  data_type: string
  note: string
  source_id: string
  source_title: string
  source_url: string
}

type Source = { id: string; title: string; year: number | null; kind: string; url: string }
type Step = { step: number; title: string; status: string; detail: string }
type DashboardPayload = {
  indicators: Indicator[]
  sources: Source[]
  filters: { years: number[]; topics: string[] }
  quality: { validated: boolean; records: number; sources: number; missing_values: number; unknown_user_counts: number }
  pipeline: Step[]
}
type View = 'overview' | 'workflow' | 'data' | 'sources'

const topicIcons: Record<string, string> = {
  'Mức độ sử dụng': '01',
  'Mục đích': '02',
  'Lĩnh vực ứng dụng': '03',
  'Giáo dục': '04',
  'Doanh nghiệp': '05',
  'Công cụ': '06',
  'Xu hướng tìm kiếm': '07',
  'Chi phí': '08',
  'Số người dùng': '09',
}

const chartColors = ['#3878f6', '#22aa90', '#8c6cf1', '#efa94c', '#35a8d2']

function metric(payload: DashboardPayload | null, id: string) {
  return payload?.indicators.find((item) => item.id === id)
}

function formatValue(item?: Indicator) {
  if (!item || item.value === null) return 'Chưa có số liệu'
  const value = Number.isInteger(item.value) ? item.value.toLocaleString('vi-VN') : item.value.toLocaleString('vi-VN', { maximumFractionDigits: 2 })
  return item.unit === '%' ? `${value}%` : `${value} ${item.unit}`
}

function App() {
  const [payload, setPayload] = useState<DashboardPayload | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [view, setView] = useState<View>('overview')
  const [year, setYear] = useState('all')
  const [topic, setTopic] = useState('all')
  const [search, setSearch] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)

  const load = () => {
    setLoading(true)
    setError('')
    fetch('/api/dashboard')
      .then(async (response) => {
        if (!response.ok) throw new Error(`API trả về ${response.status}`)
        return response.json() as Promise<DashboardPayload>
      })
      .then((data) => setPayload(data))
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Không thể kết nối API'))
      .finally(() => setLoading(false))
  }

  useEffect(() => load(), [])

  const filtered = useMemo(() => {
    if (!payload) return []
    const needle = search.trim().toLocaleLowerCase('vi')
    return payload.indicators.filter((item) => {
      const matchesYear = year === 'all' || String(item.year) === year
      const matchesTopic = topic === 'all' || item.topic === topic
      const haystack = `${item.indicator} ${item.topic} ${item.note} ${item.source_title}`.toLocaleLowerCase('vi')
      return matchesYear && matchesTopic && (!needle || haystack.includes(needle))
    })
  }, [payload, year, topic, search])

  const navItems: { id: View; title: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', title: 'Tổng quan', icon: LayoutDashboard },
    { id: 'workflow', title: 'Quy trình 7 bước', icon: Workflow },
    { id: 'data', title: 'Bảng dữ liệu', icon: Database },
    { id: 'sources', title: 'Nguồn tham khảo', icon: BookOpen },
  ]

  const selectedTitle = navItems.find((item) => item.id === view)?.title ?? 'Tổng quan'

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="brand-lockup">
          <div className="brand-mark"><Sparkles size={20} strokeWidth={2.4} /></div>
          <div><strong>AI Việt Nam</strong><span>DATA OBSERVATORY</span></div>
          <button className="icon-button close-sidebar" onClick={() => setMobileOpen(false)} aria-label="Đóng menu"><X size={18} /></button>
        </div>

        <div className="workspace-label">KHÔNG GIAN DỰ ÁN</div>
        <div className="project-chip"><span className="project-dot" /><div><b>GenAI tại Việt Nam</b><small>Khảo sát & chỉ số công khai</small></div><ChevronDown size={15} /></div>

        <div className="nav-label">KHÁM PHÁ</div>
        <nav className="side-nav" aria-label="Điều hướng chính">
          {navItems.map(({ id, title, icon: Icon }) => (
            <button key={id} className={`nav-item ${view === id ? 'active' : ''}`} onClick={() => { setView(id); setMobileOpen(false) }}>
              <Icon size={18} /><span>{title}</span>{id === 'workflow' && <span className="nav-count">7</span>}
            </button>
          ))}
        </nav>

        <div className="side-divider" />
        <div className="nav-label">PHẠM VI DỮ LIỆU</div>
        <div className="scope-card">
          <div className="scope-card-icon"><Activity size={16} /></div>
          <div><b>2024 — 2026</b><small>{payload?.quality.records ?? '—'} chỉ số · {payload?.quality.sources ?? '—'} nguồn</small></div>
        </div>

        <div className="sidebar-footer">
          <div className="api-status"><span className={`status-dot ${error ? 'status-error' : ''}`} />{error ? 'API chưa kết nối' : loading ? 'Đang kết nối dữ liệu' : 'API đang hoạt động'}</div>
          <a href="https://github.com/phucthanh2210/Data_Visualize" target="_blank" rel="noreferrer">Mã nguồn dự án <ExternalLink size={13} /></a>
        </div>
      </aside>

      {mobileOpen && <button className="mobile-scrim" aria-label="Đóng menu" onClick={() => setMobileOpen(false)} />}

      <main className="main-area">
        <header className="topbar">
          <button className="icon-button mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Mở menu"><Menu size={20} /></button>
          <div className="breadcrumbs"><span>Phân tích dữ liệu</span><span className="crumb-slash">/</span><b>{selectedTitle}</b></div>
          <div className="topbar-right"><span className="live-pill"><span /> DỮ LIỆU ĐÃ KIỂM ĐỊNH</span><button className="help-button" title="Xem quy trình" onClick={() => setView('workflow')}><CircleHelp size={18} /></button></div>
        </header>

        <div className="content-wrap">
          {error && <div className="error-banner"><CircleHelp size={18} /><span>Không tải được API: {error}. Khởi động backend theo hướng dẫn trong README.</span><button onClick={load}>Thử lại</button></div>}
          {loading && <div className="loading-banner"><span className="spinner" /> Đang tải bộ dữ liệu và nguồn…</div>}
          {!loading && payload && view === 'overview' && <Overview payload={payload} onOpenData={() => setView('data')} onOpenWorkflow={() => setView('workflow')} />}
          {!loading && payload && view === 'workflow' && <WorkflowView payload={payload} />}
          {!loading && payload && view === 'data' && <DataView payload={payload} filtered={filtered} year={year} topic={topic} search={search} setYear={setYear} setTopic={setTopic} setSearch={setSearch} />}
          {!loading && payload && view === 'sources' && <SourcesView payload={payload} />}
          {!loading && !error && !payload && <div className="empty-state">Không có dữ liệu để hiển thị.</div>}
          <footer className="page-footer"><span>AI VIỆT NAM · DATA OBSERVATORY</span><span>Chỉ số có nguồn · Không suy rộng số liệu chưa công bố</span></footer>
        </div>
      </main>
    </div>
  )
}

function Overview({ payload, onOpenData, onOpenWorkflow }: { payload: DashboardPayload; onOpenData: () => void; onOpenWorkflow: () => void }) {
  const kpis = [
    { title: 'Đã dùng AI trong 3 tháng', item: metric(payload, 'D001'), icon: UsersRoundIcon, tint: 'blue', foot: 'Người Việt có internet · 2025' },
    { title: 'Dùng AI hằng ngày', item: metric(payload, 'D002'), icon: Activity, tint: 'green', foot: 'Khảo sát người dùng online · 2025' },
    { title: 'ChatGPT đã sử dụng', item: metric(payload, 'D009'), icon: Sparkles, tint: 'violet', foot: 'Consumer AI survey · 2025' },
    { title: 'Doanh nghiệp áp dụng rộng', item: metric(payload, 'D012'), icon: Building2, tint: 'amber', foot: 'AI nói chung · khảo sát 2026' },
  ]

  const tools = payload.indicators.filter((item) => item.topic === 'Công cụ' && item.year === 2025 && item.value !== null).map((item) => ({
    label: item.indicator.replace(' đã sử dụng', ''), value: item.value ?? 0, unit: item.unit, note: item.note,
  }))
  const business = payload.indicators.filter((item) => item.topic === 'Doanh nghiệp' && item.year === 2026 && item.value !== null).map((item) => ({
    label: item.indicator, value: item.value ?? 0, unit: item.unit,
  }))
  const purposes = payload.indicators.filter((item) => ['D004', 'D005'].includes(item.id) && item.value !== null)
  const student = metric(payload, 'D007')
  const office = metric(payload, 'D008')
  const prices = payload.indicators.filter((item) => item.topic === 'Chi phí')
  const searches = payload.indicators.filter((item) => item.topic === 'Xu hướng tìm kiếm')

  return <>
    <section className="page-heading">
      <div>
        <div className="eyebrow"><span className="eyebrow-line" /> TỔNG QUAN · VIỆT NAM · 2024—2026</div>
        <h1>Bức tranh Generative AI<br /><span>đang chuyển động.</span></h1>
        <p>Góc nhìn từ khảo sát người dùng, trường học, doanh nghiệp và các tín hiệu tìm kiếm công khai.</p>
      </div>
      <button className="outline-action" onClick={onOpenWorkflow}><Workflow size={16} /> Xem quy trình 7 bước <ArrowUpRight size={15} /></button>
    </section>

    <section className="kpi-grid" aria-label="Chỉ số nổi bật">
      {kpis.map(({ title, item, icon: Icon, tint, foot }) => (
        <article className="kpi-card" key={title}>
          <div className="kpi-card-top"><span>{title}</span><span className={`kpi-icon ${tint}`}><Icon size={17} /></span></div>
          <div className="kpi-value">{formatValue(item)}</div>
          <div className="kpi-foot"><span className={`kpi-foot-dot ${tint}`} />{foot}</div>
          <div className="kpi-accent" />
        </article>
      ))}
    </section>

    <section className="chart-grid">
      <article className="panel chart-panel">
        <PanelHeading eyebrow="NGƯỜI DÙNG · 2025" title="Những công cụ đang được dùng" action={<button className="text-action" onClick={onOpenData}>Xem dữ liệu <ArrowUpRight size={14} /></button>} />
        <div className="chart-legend"><span className="legend-dot blue" />Tỷ lệ người trả lời khảo sát đã sử dụng</div>
        <MetricBarChart data={tools} color="#3878f6" />
        <p className="chart-footnote">Có thể sử dụng nhiều công cụ; tỷ lệ không phải thị phần và không cộng thành 100%. Copilot được nhắc đến cho tra cứu thông tin, nhưng nguồn không công bố tỷ lệ riêng.</p>
      </article>
      <article className="panel chart-panel">
        <PanelHeading eyebrow="DOANH NGHIỆP · 2026" title="Từ thử nghiệm đến triển khai" action={<span className="survey-size">n = 1.509</span>} />
        <div className="chart-legend"><span className="legend-dot violet" />Tổ chức/doanh nghiệp được khảo sát</div>
        <MetricBarChart data={business} color="#8766ed" percentage />
        <p className="chart-footnote">Khảo sát đo AI nói chung, không riêng GenAI. Các trạng thái được giữ theo cách phân loại của nguồn.</p>
      </article>
    </section>

    <section className="insight-grid">
      <article className="panel purpose-panel">
        <PanelHeading eyebrow="MỤC ĐÍCH SỬ DỤNG" title="AI đi vào công việc và đời sống" action={<span className="mini-tag">2025</span>} />
        <div className="purpose-list">
          {purposes.map((item, index) => <div className="purpose-row" key={item.id}>
            <div className={`purpose-icon purpose-${index}`}>
              {index === 0 ? <BookOpen size={18} /> : <Sparkles size={18} />}
            </div>
            <div className="purpose-info"><div className="purpose-title">{item.indicator.replace('Dùng AI cho ', '')}</div><div className="purpose-track"><span style={{ width: `${item.value ?? 0}%`, background: index === 0 ? '#24a589' : '#e9a74c' }} /></div></div>
            <b className="purpose-value">{formatValue(item)}</b>
          </div>)}
        </div>
        <p className="chart-footnote">Người dùng có thể chọn nhiều mục đích. Khảo sát Public First (71% dùng GenAI hằng tuần trong công việc) khác phương pháp nên được xem riêng trong bảng dữ liệu.</p>
      </article>

      <article className="panel sectors-panel">
        <PanelHeading eyebrow="GIÁO DỤC & CÔNG VIỆC" title="Nhóm người dùng tiên phong" action={<GraduationCap size={18} className="heading-icon" />} />
        <div className="sector-cards">
          <div className="sector-card student-card"><div className="sector-label"><GraduationCap size={15} /> SINH VIÊN</div><strong>{formatValue(student)}</strong><span>đã sử dụng AI trong khảo sát</span></div>
          <div className="sector-card work-card"><div className="sector-label"><Building2 size={15} /> VĂN PHÒNG & KINH DOANH</div><strong>{formatValue(office)}</strong><span>nhân viên văn phòng/chủ doanh nghiệp</span></div>
        </div>
        <p className="chart-footnote">Đây là mức sử dụng cá nhân theo khảo sát, không đồng nghĩa tổ chức đã triển khai chính thức.</p>
      </article>
    </section>

    <section className="lower-grid">
      <article className="panel signal-panel">
        <PanelHeading eyebrow="TÍN HIỆU TÌM KIẾM" title="AI trở thành chủ đề đại chúng" action={<Search size={17} className="heading-icon" />} />
        <div className="search-signal-row"><div className="signal-year">2024</div><div className="signal-content"><b>Nhóm công cụ AI nổi bật trong Year in Search</b><div className="signal-tags">{['Gemini', 'Viggle', 'Character AI', 'ChatGPT'].map((word) => <span key={word}>{word}</span>)}</div></div></div>
        <div className="search-signal-row"><div className="signal-year">2025</div><div className="signal-content"><b>AI là chủ đề tìm kiếm nổi bật</b><div className="signal-tags">{['ChatGPT', 'Gemini', 'Pixverse AI'].map((word) => <span key={word}>{word}</span>)}</div></div></div>
        <p className="chart-footnote">Year in Search phản ánh tín hiệu/xu hướng, không phải lượt tìm kiếm tuyệt đối.</p>
        <div className="search-source-links">{searches.map((item) => <a key={item.id} href={item.source_url} target="_blank" rel="noreferrer">{item.year} · {item.source_title} <ExternalLink size={12} /></a>)}</div>
      </article>

      <article className="panel pricing-panel">
        <PanelHeading eyebrow="CHI PHÍ DỊCH VỤ" title="Gói trả phí tham khảo" action={<span className="mini-tag">GIÁ THEO NGUỒN</span>} />
        <div className="price-list">{prices.map((item) => <div className="price-row" key={item.id}>
          <div className={`price-logo ${item.id === 'D018' ? 'openai-logo' : item.id === 'D020' ? 'copilot-logo' : 'google-logo'}`}>{item.id === 'D018' ? '◎' : item.id === 'D020' ? 'M' : 'G'}</div>
          <div className="price-info"><b>{item.indicator.replace(' niêm yết', '')}</b><span>{item.year} · giá niêm yết theo nguồn</span></div>
          <strong>{formatValue(item)}</strong>
        </div>)}
        </div>
        <p className="chart-footnote">Giá thay đổi theo thời điểm. Gói Microsoft 365 Personal có Copilot là gói tích hợp, không phải thuê bao Copilot độc lập. Xem nguồn trước khi sử dụng.</p>
      </article>
    </section>

    <section className="panel workflow-strip">
      <div><div className="eyebrow"><span className="eyebrow-line" /> QUY TRÌNH PHÂN TÍCH</div><h2>Từ câu hỏi đến biểu đồ, có thể truy xuất từng bước.</h2></div>
      <button className="outline-action" onClick={onOpenWorkflow}>Mở quy trình <ArrowUpRight size={15} /></button>
      <div className="workflow-mini-steps">{payload.pipeline.map((step) => <div className="workflow-mini-step" key={step.step}><span>{String(step.step).padStart(2, '0')}</span><b>{step.title}</b>{step.step < 7 && <i />}</div>)}</div>
    </section>

    <section className="data-integrity"><ShieldCheck size={17} /><span><b>{payload.quality.records} dòng đã qua kiểm định</b> · {payload.quality.sources} nguồn dẫn · {payload.quality.missing_values} giá trị NA có chủ đích</span><span className="integrity-separator">•</span><span>{payload.quality.unknown_user_counts} số người dùng nền tảng chưa công bố</span></section>
  </>
}

function UsersRoundIcon(props: { size?: number }) { return <Activity {...props} /> }

function PanelHeading({ eyebrow, title, action }: { eyebrow: string; title: string; action?: React.ReactNode }) {
  return <div className="panel-heading"><div><div className="panel-eyebrow">{eyebrow}</div><h2>{title}</h2></div>{action && <div className="panel-action">{action}</div>}</div>
}

function MetricBarChart({ data, color, percentage = true }: { data: { label: string; value: number; unit: string }[]; color: string; percentage?: boolean }) {
  if (!data.length) return <div className="chart-empty">Không có chỉ số phù hợp cho nhóm này.</div>
  return <div className="bar-chart-wrap"><ResponsiveContainer width="100%" height={Math.max(165, data.length * 48)}>
    <BarChart data={data} layout="vertical" margin={{ top: 4, right: 28, left: 5, bottom: 0 }} barCategoryGap={15}>
      <CartesianGrid stroke="#edf0f5" horizontal={false} />
      <XAxis type="number" domain={percentage ? [0, 100] : ['auto', 'auto']} tickLine={false} axisLine={false} tick={{ fill: '#8792a5', fontSize: 11 }} tickFormatter={(value: number) => percentage ? `${value}%` : String(value)} />
      <YAxis type="category" dataKey="label" width={165} tickLine={false} axisLine={false} tick={{ fill: '#526075', fontSize: 11 }} />
      <Tooltip cursor={{ fill: '#f6f8fc' }} formatter={(value) => [`${value}${percentage ? '%' : ''}`, 'Tỷ lệ khảo sát']} contentStyle={{ border: '1px solid #e5eaf2', borderRadius: 10, boxShadow: '0 10px 30px rgba(25,45,80,.1)', fontSize: 12 }} />
      <Bar dataKey="value" radius={[0, 6, 6, 0]} maxBarSize={22}>
        {data.map((entry, index) => <Cell key={`${entry.label}-${index}`} fill={chartColors[index % chartColors.length] ?? color} />)}
      </Bar>
    </BarChart>
  </ResponsiveContainer></div>
}

function WorkflowView({ payload }: { payload: DashboardPayload }) {
  const iconByStep = [Search, Database, ShieldCheck, Activity, Braces, FileSpreadsheet, LayoutDashboard]
  return <>
    <PageTitle kicker="METODOLOGI · END-TO-END" title="Bảy bước, một quy trình có thể kiểm tra." description="Mỗi bước nối từ câu hỏi nghiên cứu tới biểu đồ, kèm tệp và quy tắc xử lý tương ứng." />
    <section className="workflow-summary"><div className="workflow-summary-icon"><Check size={20} /></div><div><b>Quy trình đã được cấu hình trong repo</b><span>{payload.quality.records} chỉ số · {payload.quality.sources} nguồn · {payload.quality.missing_values} giá trị thiếu được giữ NA</span></div><span className="complete-pill">7 / 7 BƯỚC</span></section>
    <section className="steps-grid">{payload.pipeline.map((step, index) => {
      const Icon = iconByStep[index] ?? Check
      return <article className="step-card" key={step.step}>
        <div className="step-card-top"><span className="step-number">{String(step.step).padStart(2, '0')}</span><span className="step-check"><Check size={14} /></span></div>
        <div className={`step-icon step-tone-${index}`}><Icon size={20} /></div>
        <h2>{step.title}</h2><p>{step.detail}</p>
        <div className="step-artifact"><span>ĐẦU RA / THÀNH PHẦN</span><b>{stepArtifact(step.step)}</b></div>
        {index < payload.pipeline.length - 1 && <div className="step-connector" aria-hidden="true" />}
      </article>
    })}</section>
    <section className="panel workflow-caveat"><CircleHelp size={19} /><div><b>Diễn giải đúng phạm vi</b><p>“Hoàn thành” ở đây nghĩa là quy trình và sản phẩm có trong repo, dữ liệu đã qua kiểm định khi API tải lên. Tỷ lệ khảo sát khác mẫu số không được gộp thành một chuỗi xu hướng; thông tin chưa công bố giữ NA.</p></div></section>
  </>
}

function stepArtifact(step: number) {
  const artifacts = ['docs/DEFINE.md · câu hỏi & phạm vi', 'outputs/*.csv · bảng chỉ số & nguồn', 'src/genai_vn/pipeline.py · clean + validate', 'docs/DESIGN.md · lựa chọn biểu đồ', 'React · FastAPI · pandas · Recharts', 'GET /api/dashboard · JSON đã chuẩn bị', 'Dashboard · biểu đồ tương tác']
  return artifacts[step - 1] ?? '—'
}

function DataView({ payload, filtered, year, topic, search, setYear, setTopic, setSearch }: {
  payload: DashboardPayload; filtered: Indicator[]; year: string; topic: string; search: string;
  setYear: (value: string) => void; setTopic: (value: string) => void; setSearch: (value: string) => void;
}) {
  return <>
    <PageTitle kicker="DATA EXPLORER · SOURCE-LINKED" title="Bảng dữ liệu đã chuẩn hóa." description="Lọc theo năm, nhóm chỉ số hoặc từ khóa; mỗi hàng giữ mẫu số, ghi chú và liên kết nguồn để kiểm tra." />
    <section className="panel data-panel">
      <div className="filter-toolbar">
        <label className="search-control"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Tìm chỉ số, nguồn, ghi chú…" /></label>
        <label className="select-control"><span>Năm</span><select value={year} onChange={(event) => setYear(event.target.value)}><option value="all">Tất cả năm</option>{payload.filters.years.map((item) => <option key={item} value={item}>{item}</option>)}</select><ChevronDown size={14} /></label>
        <label className="select-control topic-select"><span>Nhóm</span><select value={topic} onChange={(event) => setTopic(event.target.value)}><option value="all">Tất cả nhóm</option>{payload.filters.topics.map((item) => <option key={item}>{item}</option>)}</select><ChevronDown size={14} /></label>
        <span className="result-count">{filtered.length} / {payload.indicators.length} dòng</span>
      </div>
      <div className="table-wrap"><table><thead><tr><th>Năm</th><th>Nhóm chỉ số</th><th>Chỉ số</th><th>Giá trị</th><th>Mẫu số / phạm vi</th><th>Nguồn</th></tr></thead><tbody>
        {filtered.map((item) => <tr key={item.id}>
          <td><span className="year-cell">{item.year ?? '—'}</span></td><td><span className="topic-cell"><i>{topicIcons[item.topic] ?? '•'}</i>{item.topic}</span></td><td className="indicator-cell"><b>{item.indicator}</b><small>{item.note}</small></td><td><span className={`value-cell ${item.value === null ? 'muted-value' : ''}`}>{formatValue(item)}</span></td><td className="population-cell">{item.population}<small>{item.scope}</small></td><td><a className="source-link" href={item.source_url} target="_blank" rel="noreferrer" title={item.source_title}>{item.source_id}<ExternalLink size={12} /></a></td>
        </tr>)}
      </tbody></table>{filtered.length === 0 && <div className="table-empty">Không tìm thấy dòng phù hợp.</div>}</div>
      <div className="table-note"><ShieldCheck size={15} /> Dữ liệu đã qua kiểm định. NA là số liệu chưa công bố/không xác định, không phải số 0.</div>
    </section>
  </>
}

function SourcesView({ payload }: { payload: DashboardPayload }) {
  return <>
    <PageTitle kicker="SOURCE REGISTER · PROVENANCE" title="Mỗi con số có dấu vết nguồn." description="Danh mục nguồn được nối với mã nguồn trong bảng chỉ số. Mở đường dẫn gốc để đối chiếu trước khi trích dẫn." />
    <section className="source-stats"><div><b>{payload.sources.length}</b><span>nguồn trong danh mục</span></div><div><b>{payload.indicators.length}</b><span>chỉ số có mã nguồn</span></div><div><b>{payload.quality.missing_values}</b><span>giá trị NA có ghi chú</span></div></section>
    <section className="source-list">{payload.sources.map((source) => {
      const linked = payload.indicators.filter((item) => item.source_id === source.id)
      return <article className="source-card" key={source.id}>
        <div className="source-card-id">{source.id}</div>
        <div className="source-card-main"><div className="source-card-meta"><span>{source.kind}</span>{source.year && <span>{source.year}</span>}</div><h2>{source.title}</h2><p>{linked.length} dòng dữ liệu tham chiếu nguồn này</p><div className="source-metrics">{linked.slice(0, 3).map((item) => <span key={item.id}>{item.id} · {item.topic}</span>)}</div></div>
        <a className="source-open" href={source.url} target="_blank" rel="noreferrer">Mở nguồn <ExternalLink size={15} /></a>
      </article>
    })}</section>
  </>
}

function PageTitle({ kicker, title, description }: { kicker: string; title: string; description: string }) {
  return <section className="page-heading secondary-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> {kicker}</div><h1>{title}</h1><p>{description}</p></div></section>
}

export default App
