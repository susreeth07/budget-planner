import PropTypes from 'prop-types'
import { memo, useEffect, useMemo, useRef, useState } from 'react'
import { Chart, registerables } from 'chart.js'
import { useCountUp } from '../../hooks/useAnimations'
import { formatCurrency } from '../../utils/formatters'
import { PanelShell } from './PanelShell'

Chart.register(...registerables)
Chart.defaults.color = '#7dd3fc'
Chart.defaults.borderColor = 'rgba(0,245,212,0.08)'
Chart.defaults.backgroundColor = 'rgba(0,8,20,0.5)'

const CHART_COLORS = {
  vault: '#00f5d4',
  savings: '#ffd166',
  expenses: '#ef476f',
}

// Sub-components for count-up numbers and progress tracks
const AnimatedMetric = memo(function AnimatedMetric({ value }) {
  const animatedValue = useCountUp(value)
  return <>{formatCurrency(animatedValue)}</>
})

AnimatedMetric.propTypes = {
  value: PropTypes.number.isRequired,
}

const AnimatedProgress = memo(function AnimatedProgress({ value, max = 100, className, ...props }) {
  const animatedValue = useCountUp(value)
  return <progress className={className} value={animatedValue} max={max} {...props} />
})

AnimatedProgress.propTypes = {
  value: PropTypes.number.isRequired,
  max: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  className: PropTypes.string,
}

// 1. Vault Panel details
function VaultOverview() {
  const inc = useCountUp(6800)
  const inv = useCountUp(2100)
  const net = useCountUp(4700)

  const [barWidths, setBarWidths] = useState({ salary: 0, freelance: 0, dividends: 0 })
  useEffect(() => {
    const t = setTimeout(() => {
      setBarWidths({ salary: 74, freelance: 18, dividends: 8 })
    }, 150)
    return () => clearTimeout(t)
  }, [])

  return (
    <div className="flex flex-col gap-5">
      {/* 3 cards key metrics row */}
      <div className="grid grid-cols-3 gap-2">
        <article className="flex flex-col gap-1 p-2 rounded bg-slate-900/60 border border-teal-500/20 text-center">
          <small className="text-[7.5px] tracking-widest text-slate-400 font-semibold uppercase">INCOME</small>
          <strong className="text-xs font-mono text-teal-400 font-bold">{formatCurrency(inc)}</strong>
          <span className="text-[8px] text-emerald-400 bg-emerald-500/10 px-1 py-0.5 rounded inline-block self-center shadow-[0_0_8px_rgba(52,211,153,0.12)]">+12% MoM</span>
        </article>
        <article className="flex flex-col gap-1 p-2 rounded bg-slate-900/60 border border-amber-500/20 text-center">
          <small className="text-[7.5px] tracking-widest text-slate-400 font-semibold uppercase">INVESTED</small>
          <strong className="text-xs font-mono text-amber-400 font-bold">{formatCurrency(inv)}</strong>
          <span className="text-[8px] text-amber-400 bg-amber-500/10 px-1 py-0.5 rounded inline-block self-center">+5.2% ROI</span>
        </article>
        <article className="flex flex-col gap-1 p-2 rounded bg-slate-900/60 border border-emerald-500/20 text-center">
          <small className="text-[7.5px] tracking-widest text-slate-400 font-semibold uppercase">NET</small>
          <strong className="text-xs font-mono text-emerald-400 font-bold">{formatCurrency(net)}</strong>
          <span className="text-[8px] text-teal-300 bg-teal-500/10 px-1 py-0.5 rounded inline-block self-center shadow-[0_0_8px_rgba(0,245,212,0.12)]">↑ healthy</span>
        </article>
      </div>

      {/* Sources list loading over 500ms */}
      <div className="flex flex-col gap-3">
        <small className="text-[9px] tracking-widest text-slate-400 font-bold">INCOME SOURCES</small>
        <div className="flex flex-col gap-2">
          <div className="flex flex-col gap-1">
            <span className="flex justify-between text-[11px] font-mono text-slate-200">
              <span>● Salary</span>
              <span>{formatCurrency(5000)} (74%)</span>
            </span>
            <div className="h-1.5 w-full bg-slate-800/80 rounded-full overflow-hidden">
              <div className="h-full bg-teal-400 rounded-full transition-all duration-700 ease-out" style={{ width: `${barWidths.salary}%` }} />
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <span className="flex justify-between text-[11px] font-mono text-slate-200">
              <span>● Freelance</span>
              <span>{formatCurrency(1500)} (18%)</span>
            </span>
            <div className="h-1.5 w-full bg-slate-800/80 rounded-full overflow-hidden">
              <div className="h-full bg-teal-400 rounded-full transition-all duration-700 ease-out" style={{ width: `${barWidths.freelance}%` }} />
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <span className="flex justify-between text-[11px] font-mono text-slate-200">
              <span>● Dividends</span>
              <span>{formatCurrency(300)} (8%)</span>
            </span>
            <div className="h-1.5 w-full bg-slate-800/80 rounded-full overflow-hidden">
              <div className="h-full bg-teal-400 rounded-full transition-all duration-700 ease-out" style={{ width: `${barWidths.dividends}%` }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// 2. Savings Panel details
function SavingsOverview() {
  const goalVal = useCountUp(12400)
  const [svgOffset, setSvgOffset] = useState(251.2) // 2 * Math.PI * r (r=40)
  const [goalProgress, setGoalProgress] = useState({ emergency: 0, travel: 0, laptop: 0 })
  const [barHeights, setBarHeights] = useState({ m1: 0, m2: 0, m3: 0, m4: 0, m5: 0, m6: 0 })

  useEffect(() => {
    const t = setTimeout(() => {
      setSvgOffset(251.2 * (1 - 0.248))
      setGoalProgress({ emergency: 80, travel: 28, laptop: 12 })
      setBarHeights({ m1: 40, m2: 60, m3: 50, m4: 75, m5: 90, m6: 70 })
    }, 150)
    return () => clearTimeout(t)
  }, [])

  return (
    <div className="flex flex-col gap-5">
      {/* Primary Savings Stat */}
      <div className="text-center flex flex-col gap-1">
        <small className="text-[9px] tracking-widest text-slate-400 font-semibold uppercase">TOTAL SAVINGS</small>
        <strong className="text-3xl font-mono text-amber-400 font-bold">{formatCurrency(goalVal)}</strong>
        <span className="text-[10px] text-slate-400">of ₹50,000 global target</span>
      </div>

      {/* SVG Progress Ring */}
      <div className="flex justify-center my-1">
        <div className="relative w-24 h-24 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90">
            <circle cx="48" cy="48" r="38" stroke="rgba(255, 209, 102, 0.08)" strokeWidth="5" fill="transparent" />
            <circle
              cx="48"
              cy="48"
              r="38"
              stroke="#ffd166"
              strokeWidth="5"
              fill="transparent"
              strokeDasharray="238.7"
              strokeDashoffset={svgOffset}
              className="transition-all duration-1000 ease-out"
            />
          </svg>
          <div className="absolute flex flex-col items-center">
            <span className="text-sm font-mono font-bold text-amber-400">24.8%</span>
            <span className="text-[7px] tracking-widest text-slate-400 uppercase">FUNDED</span>
          </div>
        </div>
      </div>

      {/* Monthly savings bars */}
      <div className="flex flex-col gap-2">
        <small className="text-[9px] tracking-widest text-slate-400 font-bold">MONTHLY HISTOGRAM</small>
        <div className="flex items-end justify-between gap-1.5 h-20 px-2 bg-slate-950/40 rounded border border-amber-500/10 py-1.5">
          {Object.entries(barHeights).map(([monthKey, height], idx) => {
            const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']
            const isCurrent = idx === 5
            return (
              <div key={monthKey} className="flex flex-col items-center flex-1 h-full justify-end">
                <div
                  className={`w-full bg-amber-400/80 rounded-t transition-all duration-800 ease-out ${isCurrent ? 'animate-pulse bg-amber-400' : ''}`}
                  style={{ height: `${height}%` }}
                />
                <span className="text-[8px] font-mono text-slate-400 mt-1">{months[idx]}</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Goals list */}
      <div className="flex flex-col gap-2">
        <small className="text-[9px] tracking-widest text-slate-400 font-bold font-semibold uppercase">GOALS CONDUITS</small>
        <div className="flex flex-col gap-2">
          <div className="flex flex-col gap-1">
            <span className="flex justify-between text-[10px] font-mono text-slate-200">
              <span>Emergency Fund</span>
              <span>80% · {formatCurrency(40000)}</span>
            </span>
            <div className="h-1.5 w-full bg-slate-800/85 rounded-full overflow-hidden">
              <div className="h-full bg-amber-400 rounded-full transition-all duration-700 ease-out" style={{ width: `${goalProgress.emergency}%` }} />
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <span className="flex justify-between text-[10px] font-mono text-slate-200">
              <span>Japan Trip</span>
              <span>28% · {formatCurrency(14000)}</span>
            </span>
            <div className="h-1.5 w-full bg-slate-800/85 rounded-full overflow-hidden">
              <div className="h-full bg-amber-400 rounded-full transition-all duration-700 ease-out" style={{ width: `${goalProgress.travel}%` }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// 3. Expenses Panel details
function ExpensesOverview() {
  const expVal = useCountUp(2600)
  const [widths, setWidths] = useState({ food: 0, transport: 0, bills: 0, ent: 0 })

  useEffect(() => {
    const t = setTimeout(() => {
      setWidths({ food: 35, transport: 20, bills: 25, ent: 20 })
    }, 150)
    return () => clearTimeout(t)
  }, [])

  const transactions = [
    { date: 'Jun 04', name: 'Swiggy Food Delivery', icon: '🍕', amount: -340 },
    { date: 'Jun 03', name: 'Ola Cab Rides', icon: '🚗', amount: -180 },
    { date: 'Jun 02', name: 'Netflix Premium Subscription', icon: '🎬', amount: -199 },
    { date: 'Jun 01', name: 'Fuel Refill Station', icon: '⛽', amount: -300 },
    { date: 'May 31', name: 'Gym Membership Fee', icon: '🏋️', amount: -250 },
  ]

  return (
    <div className="flex flex-col gap-4">
      {/* Centered Total */}
      <div className="text-center flex flex-col gap-0.5">
        <small className="text-[9px] tracking-widest text-slate-400 font-semibold uppercase">TOTAL EXPENSES</small>
        <strong className="text-3xl font-mono text-rose-400 font-bold">{formatCurrency(expVal)}</strong>
        <span className="text-[9px] text-slate-400">Total spent this month</span>
      </div>

      {/* Category breakdown */}
      <div className="flex flex-col gap-2.5">
        <small className="text-[9px] tracking-widest text-slate-400 font-bold uppercase">CATEGORIES MATRIX</small>
        <div className="flex flex-col gap-2">
          <div className="flex flex-col gap-1">
            <span className="flex justify-between text-[11px] font-mono text-slate-200">
              <span>🍕 Food (35%)</span>
              <span>{formatCurrency(910)}</span>
            </span>
            <div className="h-1.5 w-full bg-slate-800/80 rounded-full overflow-hidden">
              <div className="h-full bg-rose-400 rounded-full transition-all duration-700 ease-out" style={{ width: `${widths.food}%` }} />
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <span className="flex justify-between text-[11px] font-mono text-slate-200">
              <span>🚗 Transport (20%)</span>
              <span>{formatCurrency(520)}</span>
            </span>
            <div className="h-1.5 w-full bg-slate-800/80 rounded-full overflow-hidden">
              <div className="h-full bg-rose-400 rounded-full transition-all duration-700 ease-out" style={{ width: `${widths.transport}%` }} />
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <span className="flex justify-between text-[11px] font-mono text-slate-200">
              <span>⚡ Utility Bills (25%)</span>
              <span>{formatCurrency(650)}</span>
            </span>
            <div className="h-1.5 w-full bg-slate-800/80 rounded-full overflow-hidden">
              <div className="h-full bg-rose-400 rounded-full transition-all duration-700 ease-out" style={{ width: `${widths.bills}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Staggered recent transactions */}
      <div className="flex flex-col gap-2">
        <small className="text-[9px] tracking-widest text-slate-400 font-bold uppercase">TRANSACTION JOURNAL</small>
        <div className="flex flex-col gap-2 max-h-40 overflow-y-auto pr-1">
          {transactions.map((tx, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between p-2 rounded bg-slate-950/65 border border-rose-500/10 transition-all duration-500 transform translate-x-4 opacity-0"
              style={{
                animation: 'insight-in 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards',
                animationDelay: `${idx * 80}ms`
              }}
            >
              <div className="flex items-center gap-2.5">
                <span className="text-xs">{tx.icon}</span>
                <div className="flex flex-col">
                  <span className="text-[10.5px] font-medium text-slate-100">{tx.name}</span>
                  <span className="text-[8.5px] text-slate-400">{tx.date}</span>
                </div>
              </div>
              <span className="text-[11px] font-mono font-bold text-rose-400">-{formatCurrency(Math.abs(tx.amount))}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export const FinancialPanel = memo(function FinancialPanel({ panelId, onClose }) {
  const [tab, setTab] = useState('overview')
  const chartRef = useRef(null)
  const chartInstance = useRef(null)

  const dataTitle = panelId === 'vault' ? 'Income & Investments' : (panelId === 'savings' ? 'Savings Core' : 'Expense Matrix')
  const eyebrowText = panelId === 'vault' ? 'Assets & Earnings' : (panelId === 'savings' ? 'Reserve Targets' : 'Monthly Outflow')
  const accentColor = panelId === 'vault' ? 'teal' : (panelId === 'savings' ? 'gold' : 'coral')

  const chartData = useMemo(() => {
    if (panelId === 'expenses') {
      return {
        labels: ['Food', 'Transport', 'Bills', 'Entertainment'],
        datasets: [{
          data: [910, 520, 650, 520],
          backgroundColor: ['#ef476f', '#ffd166', '#00f5d4', '#7eb8ff'],
          borderColor: 'rgba(2, 10, 20, 0.92)',
          borderWidth: 2,
        }],
      }
    }
    return {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
      datasets: [
        {
          label: 'Income',
          data: [4200, 4800, 5100, 5800, 6100, 6800],
          borderColor: CHART_COLORS.vault,
          backgroundColor: `${CHART_COLORS.vault}15`,
          fill: true,
          tension: 0.38,
          borderWidth: 2,
        },
        {
          label: 'Expenses',
          data: [2100, 2200, 2400, 2300, 2500, 2600],
          borderColor: CHART_COLORS.expenses,
          backgroundColor: `${CHART_COLORS.expenses}10`,
          fill: true,
          tension: 0.38,
          borderWidth: 1.5,
        }
      ],
    }
  }, [panelId])

  useEffect(() => {
    if (tab !== 'trends' || !chartRef.current) return undefined
    chartInstance.current?.destroy()
    chartInstance.current = new Chart(chartRef.current, {
      type: panelId === 'expenses' ? 'doughnut' : 'line',
      data: chartData,
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 600, easing: 'easeOutQuart' },
        plugins: {
          legend: {
            display: true,
            position: 'bottom',
            labels: { boxWidth: 12, font: { size: 9, family: 'Orbitron' } }
          }
        },
        scales: panelId === 'expenses' ? undefined : {
          x: { grid: { display: false } },
          y: { grid: { color: 'rgba(125,211,252,0.06)' } },
        },
      },
    })
    return () => {
      chartInstance.current?.destroy()
      chartInstance.current = null
    }
  }, [chartData, panelId, tab])

  return (
    <PanelShell title={dataTitle} eyebrow={eyebrowText} accent={accentColor} onClose={onClose}>
      <div className="panel-tabs" role="tablist">
        <button type="button" className={tab === 'overview' ? 'is-active' : ''} onClick={() => setTab('overview')}>Overview</button>
        <button type="button" className={tab === 'trends' ? 'is-active' : ''} onClick={() => setTab('trends')}>Trends</button>
      </div>
      {tab === 'overview' ? (
        <>
          {panelId === 'vault' && <VaultOverview />}
          {panelId === 'savings' && <SavingsOverview />}
          {panelId === 'expenses' && <ExpensesOverview />}
        </>
      ) : (
        <div className="chart-wrap"><canvas ref={chartRef} /></div>
      )}
    </PanelShell>
  )
})

FinancialPanel.propTypes = {
  panelId: PropTypes.oneOf(['vault', 'savings', 'expenses']).isRequired,
  onClose: PropTypes.func.isRequired,
}
