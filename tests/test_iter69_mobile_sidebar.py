# Iter69: phone-friendly sidebar regression (run via browser_automation; expects `page`, cookie session_token=test_free_session_token)
base = "https://obsidian-preview.preview.emergentagent.com"
M = """() => { const sb=document.querySelector('[data-testid=sidebar]'); const r=sb&&sb.getBoundingClientRect(); const main=document.querySelector('main');
 return {sw:document.documentElement.scrollWidth, vw:innerWidth, sbLeft:r&&r.left, sbW:r&&Math.round(r.width), topbar:!!document.querySelector('[data-testid=mobile-topbar]'),
 pickers:document.querySelectorAll('[data-testid=language-picker-btn]').length, mainML:main&&getComputedStyle(main).marginLeft, backdrop:!!document.querySelector('[data-testid=mobile-menu-backdrop]')} }"""
# Checks: 390/360 -> sw==vw, sbLeft<0, topbar, 1 picker; menu-btn opens (sbLeft 0 + backdrop); backdrop / X / nav link close;
# topbar stays at top:0 after window.scrollTo(0,600) (currently FAILS: main overflow-x-hidden breaks sticky);
# language-tip rect right <= vw (currently FAILS: 577 > 390); 767 -> phone, 768 -> desktop (ML 256), collapse -> 80.
