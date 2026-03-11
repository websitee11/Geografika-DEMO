/**
 * [V] VENTANA: UI Scripts for Roadmap v2.0
 * Enhanced with scroll-triggered animations, animated progress bars, and IntersectionObserver
 */

document.addEventListener('DOMContentLoaded', () => {

    // ═══════════════════════════════════════════
    //  SCROLL-TRIGGERED ANIMATIONS (IntersectionObserver)
    // ═══════════════════════════════════════════
    const observerOptions = {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                // Add stagger delay based on order
                const delay = entry.target.dataset.delay || 0;
                setTimeout(() => {
                    entry.target.classList.add('visible');
                }, delay);
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observe all animated elements
    let delayCounter = 0;
    document.querySelectorAll('[data-animate]').forEach(el => {
        el.dataset.delay = delayCounter * 100;
        delayCounter++;
        observer.observe(el);
    });

    // ═══════════════════════════════════════════
    //  PROGRESS BARS — Animate on scroll
    // ═══════════════════════════════════════════
    const progressObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.classList.add('animate');
                }, 300);
                progressObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.3 });

    document.querySelectorAll('.phase-progress-bar').forEach(bar => {
        progressObserver.observe(bar);
    });

    // ═══════════════════════════════════════════
    //  RADAR CHART — Tech Maturity Diagnostic
    // ═══════════════════════════════════════════
    const ctx = document.getElementById('stackRadar').getContext('2d');

    const colorTeal = 'rgba(0, 212, 200, 0.85)';
    const colorTealFill = 'rgba(0, 212, 200, 0.15)';
    const colorGray = 'rgba(255, 255, 255, 0.4)';
    const colorGrayFill = 'rgba(255, 255, 255, 0.03)';

    const data = {
        labels: [
            'CAD/CNC',
            'APIs Geoespaciales',
            'WebXR (AR)',
            'BD Geoespaciales',
            'Agentes IA',
            'NFC Figital'
        ],
        datasets: [{
            label: 'Estado Actual 2024',
            data: [90, 30, 10, 20, 10, 5],
            fill: true,
            backgroundColor: colorGrayFill,
            borderColor: colorGray,
            borderWidth: 2,
            pointBackgroundColor: colorGray,
            pointBorderColor: 'rgba(255,255,255,0.8)',
            pointRadius: 4,
            pointHoverRadius: 6,
            pointHoverBackgroundColor: '#fff',
            pointHoverBorderColor: colorGray
        }, {
            label: 'Objetivo P-M-A-V 2026',
            data: [95, 85, 80, 75, 90, 85],
            fill: true,
            backgroundColor: colorTealFill,
            borderColor: colorTeal,
            borderWidth: 2,
            pointBackgroundColor: colorTeal,
            pointBorderColor: 'rgba(255,255,255,0.8)',
            pointRadius: 4,
            pointHoverRadius: 6,
            pointHoverBackgroundColor: '#fff',
            pointHoverBorderColor: colorTeal
        }]
    };

    Chart.defaults.color = '#9CA3AF';
    Chart.defaults.font.family = "'Space Grotesk', system-ui, sans-serif";

    new Chart(ctx, {
        type: 'radar',
        data: data,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: {
                duration: 1500,
                easing: 'easeOutQuart'
            },
            scales: {
                r: {
                    angleLines: {
                        color: 'rgba(255, 255, 255, 0.06)',
                        lineWidth: 1
                    },
                    grid: {
                        color: 'rgba(255, 255, 255, 0.06)',
                        lineWidth: 1
                    },
                    pointLabels: {
                        color: '#E5E7EB',
                        font: { size: 10, weight: '500' },
                        padding: 15
                    },
                    ticks: {
                        display: false,
                        min: 0,
                        max: 100
                    }
                }
            },
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        boxWidth: 10,
                        boxHeight: 10,
                        padding: 20,
                        usePointStyle: true,
                        pointStyle: 'circle',
                        font: { size: 11 }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(6, 6, 8, 0.9)',
                    borderColor: 'rgba(0, 212, 200, 0.3)',
                    borderWidth: 1,
                    titleFont: { weight: '600' },
                    bodyFont: { size: 12 },
                    padding: 12,
                    displayColors: true,
                    callbacks: {
                        label: function(context) {
                            return ` ${context.dataset.label}: ${context.parsed.r}%`;
                        }
                    }
                }
            }
        }
    });

});
