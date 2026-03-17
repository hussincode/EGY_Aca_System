(function(){
  const loginPage = 'login.html';
  const homePage = 'indx.html';

  function isLoginPage(){
    return window.location.pathname.split('/').pop() === loginPage;
  }

  function redirectToLogin(){
    if (!isLoginPage()) window.location.href = loginPage;
  }

  function redirectToHome(){
    if (isLoginPage()) window.location.href = homePage;
  }

  function isLoggedIn(){
    return !!localStorage.getItem('loggedInUser');
  }

  function logout(){
    localStorage.removeItem('loggedInUser');
    redirectToLogin();
  }

  // Expose logout globally so it can be used in inline HTML links
  window.logout = logout;

  // Ensure pages are protected
  if (isLoggedIn()) {
    redirectToHome();
  } else {
    redirectToLogin();
  }

  // Keep all open tabs/windows in sync (login/logout)
  window.addEventListener('storage', (e) => {
    if (e.key === 'loggedInUser') {
      if (!isLoggedIn()) {
        redirectToLogin();
      } else {
        redirectToHome();
      }
    }
  });
})();
