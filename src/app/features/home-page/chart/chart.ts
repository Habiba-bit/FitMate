import { Component, OnInit, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartOptions, registerables } from 'chart.js';
import { Chart } from 'chart.js';
import { DailyLogService } from '../../../core/services/daily-log.service';
import { TokenService } from '../../../core/services/token.service';

Chart.register(...registerables); //registerables are an array containing all built-in components (line charts, bar charts, tooltips, legends, scales).

@Component({
  selector: 'app-weight-history-chart',
  standalone: true,
  imports: [CommonModule, BaseChartDirective],
  templateUrl: './chart.html',
  styleUrls: ['./chart.scss'],
})
export class WeightHistoryComponent implements OnInit {

  @ViewChild(BaseChartDirective) 
  chart?: BaseChartDirective;
  
// Angular directive put it on a <canvas> to be a bridge between Angular and the underlying Chart.js library    
// it takes your data/options/type and draws the chart on that canvas
// Without it, Chart.js wouldn't know how to render inside an Angular template reactively

  #tokenService = inject(TokenService);
  #dailyLogService = inject(DailyLogService);

  lineChartType: 'line' = 'line';
  lineChartData: ChartConfiguration<'line'>['data'] = { //labels, datasets, colors
    labels: [],
    datasets: [
      {
        label: 'Weight (kg)',
        data: [],
        borderColor: '#4CAF50',
        backgroundColor: 'rgba(76,175,80,0.2)',
        fill: true,
        tension: 0.35,
        pointRadius: 5,
        pointHoverRadius: 7,
        hidden: false,
      },
    ],
  };

  lineChartOptions: ChartOptions<'line'> = { //scales, legend, responsiveness
    responsive: true,
    maintainAspectRatio: false,

    plugins: {
      legend: {
        display: true,
      },
    },

    scales: {
      x: {
        title: {
          display: true,
          text: 'Date',
        },
      },

      y: {
        title: {
          display: true,
          text: 'Weight (kg)',
        },
        beginAtZero: false,
      },
    },
  };

  ngOnInit(): void {
    const userId = this.#tokenService.getUserId();
    if (userId === null) return;

    this.loadWeightHistory(userId);
  }

  loadWeightHistory(userId: number): void {
    this.#dailyLogService.getWeightHistory(userId).subscribe({
      next: (history) => {
        history.sort((a, b) => new Date(a.logDate).getTime() - new Date(b.logDate).getTime());

        this.lineChartData.labels = history.map((item) =>
          new Date(item.logDate).toLocaleDateString(),
        );

        this.lineChartData.datasets[0].data = history.map((item) => item.weightKg);
        this.chart?.update();
      },

      error: (err) => {
        console.error(err);
      },
    });
  }
}
