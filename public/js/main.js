// Socket.IO connection for real-time updates
const socket = io();

socket.on('connect', () => {
    console.log('Connected to server');
});

socket.on('stockUpdate', (data) => {
    console.log('Stock update received:', data);
    // Refresh page if on products or dashboard
    if (window.location.pathname.includes('/products') || 
        window.location.pathname.includes('/dashboard')) {
        location.reload();
    }
});

socket.on('saleRecorded', (data) => {
    console.log('Sale recorded:', data);
    // Refresh page if on sales history or dashboard
    if (window.location.pathname.includes('/sales') || 
        window.location.pathname.includes('/dashboard')) {
        location.reload();
    }
});

// Auto-hide alerts after 5 seconds
document.addEventListener('DOMContentLoaded', () => {
    const alerts = document.querySelectorAll('.alert');
    alerts.forEach(alert => {
        setTimeout(() => {
            alert.style.transition = 'opacity 0.5s';
            alert.style.opacity = '0';
            setTimeout(() => alert.remove(), 500);
        }, 5000);
    });
});

