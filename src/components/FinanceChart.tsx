import { useEffect, useRef } from 'react';
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js';
import { formatRp } from '../constants';
import type { Expense, Transaction } from '../types';

Chart.register(
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
);

interface FinanceChartProps {
  transactions: Transaction[];
  expenses: Expense[];
  bodyFont: string;
}

export function FinanceChart({
  transactions,
  expenses,
  bodyFont,
}: FinanceChartProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const months: string[] = [];
    const incomeData: number[] = [];
    const expenseData: number[] = [];
    const now = new Date();

    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('id-ID', {
        month: 'short',
        year: '2-digit',
      });
      months.push(label);

      const inc = transactions
        .filter((t) => t.status === 'Lunas' && t.date.startsWith(key))
        .reduce((sum, t) => sum + t.total, 0);
      const exp = expenses
        .filter((e) => e.date.startsWith(key))
        .reduce((sum, e) => sum + e.amount, 0);

      incomeData.push(inc);
      expenseData.push(exp);
    }

    if (chartRef.current) {
      chartRef.current.destroy();
    }

    chartRef.current = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: months,
        datasets: [
          {
            label: 'Pemasukan',
            data: incomeData,
            backgroundColor: '#68351F',
            borderRadius: 8,
            barPercentage: 0.65,
          },
          {
            label: 'Pengeluaran',
            data: expenseData,
            backgroundColor: '#E9D8C5',
            borderRadius: 8,
            barPercentage: 0.65,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: '#68351F',
              font: { family: bodyFont, size: 12 },
              boxWidth: 12,
              usePointStyle: true,
            },
          },
          tooltip: {
            callbacks: {
              label: (context) =>
                `${context.dataset.label}: ${formatRp(Number(context.raw || 0))}`,
            },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            grid: { color: '#E9D8C555' },
            ticks: {
              color: '#A58A76',
              font: { family: bodyFont, size: 11 },
              callback: (value) => {
                const num = Number(value);
                if (num >= 1000000) return `${num / 1000000}jt`;
                if (num >= 1000) return `${num / 1000}rb`;
                return String(num);
              },
            },
          },
          x: {
            grid: { display: false },
            ticks: {
              color: '#68351F',
              font: { family: bodyFont, size: 12 },
            },
          },
        },
      },
    });

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [transactions, expenses, bodyFont]);

  return (
    <div className="relative h-60 sm:h-72 w-full min-w-0 max-w-full overflow-hidden">
      <canvas ref={canvasRef} className="block w-full max-w-full" />
    </div>
  );
}
