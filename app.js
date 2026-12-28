function confirmRenewal() {
    closeRenewalModal();
    
    showToast(`تم بدء طلب تجديد ${activeRenewalTarget} بنجاح.`);


    
    const progressBar = document.getElementById('progress-bar');
    const trackerStatus = document.getElementById('tracker-status');
    

    progressBar.style.width = '25%';
    trackerStatus.innerText = 'المرحلة الحالية: التحقق من البيانات';

    
    setTimeout(() => {
        progressBar.style.width = '55%';
        trackerStatus.innerText = 'المرحلة الحالية: الدفع الذكي';
    }, 2000);

    
    setTimeout(() => {
        progressBar.style.width = '80%';
        trackerStatus.innerText = 'المرحلة الحالية: حجز الموعد';
    }, 4000);

    
    setTimeout(() => {
        progressBar.style.width = '100%';
        trackerStatus.innerText = 'المرحلة الحالية: إصدار الوثيقة';
        showToast(`تم إصدار ${activeRenewalTarget} بنجاح.`);
    }, 6000);
}
