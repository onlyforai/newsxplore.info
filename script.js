document.addEventListener('DOMContentLoaded', () => {

    /* -------------------------------------
       1. SCROLLSPY LOGIC
    -------------------------------------- */
    const sections = Array.from(document.querySelectorAll('section[id], h2[id]'));
    const navLinks = document.querySelectorAll('.toc-nav a[href^="#"]');

    if (sections.length > 0 && navLinks.length > 0) {
        window.addEventListener('scroll', () => {
            let current = '';
            sections.forEach(section => {
                const sectionTop = section.offsetTop;
                if (window.scrollY >= sectionTop - 100) {
                    current = section.getAttribute('id');
                }
            });

            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${current}`) {
                    link.classList.add('active');
                }
            });
        });
        window.dispatchEvent(new Event('scroll'));
    }

    /* -------------------------------------
       2. ADMIN MODE: SECURE LOGIN
    -------------------------------------- */
    const adminToggle = document.getElementById('admin-toggle');
    let isAdmin = false;

    // Apply any saved custom images immediately on page load
    document.querySelectorAll('img').forEach(img => {
        const originalSrc = img.getAttribute('src');
        const customSrc = localStorage.getItem('custom_img_' + originalSrc);
        
        img.setAttribute('data-original-src', originalSrc); // Save purely for admin reset
        
        if (customSrc) {
            img.src = customSrc;
        }

        /* -------------------------------------
           3. FULL DRAG & DROP SUPPORT
        -------------------------------------- */
        img.addEventListener('dragover', (e) => {
            if (!isAdmin) return;
            e.preventDefault();
            img.style.outline = "6px dashed #4f46e5";
            img.style.opacity = '0.7';
        });
        
        img.addEventListener('dragleave', (e) => {
            if (!isAdmin) return;
            e.preventDefault();
            img.style.outline = "";
            img.style.opacity = '1';
        });

        img.addEventListener('drop', (e) => {
            if (!isAdmin) return;
            e.preventDefault();
            img.style.outline = "";
            img.style.opacity = '1';
            
            if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                const file = e.dataTransfer.files[0];
                if (file.type.startsWith('image/')) {
                    const reader = new FileReader();
                    reader.onload = (event) => {
                        const base64Str = event.target.result;
                        try {
                            localStorage.setItem('custom_img_' + originalSrc, base64Str);
                            img.src = base64Str;
                        } catch(err) {
                            alert("Error: Image file is too large for browser storage. Please try a heavily compressed image or use URL mode.");
                        }
                    };
                    reader.readAsDataURL(file);
                } else {
                    alert("Please drop a valid image file.");
                }
            }
        });
    });

    /* -------------------------------------
       4. AUTH LOGIC & CLICK TO CHANGE
    -------------------------------------- */
    if (adminToggle) {
        adminToggle.addEventListener('click', (e) => {
            e.preventDefault();
            
            if (isAdmin) {
                // Logout
                isAdmin = false;
                alert("🔴 ADMIN LOGGED OUT.");
                document.body.classList.remove('admin-mode-active');
                adminToggle.innerText = "Admin Login";
                adminToggle.style.color = "";
            } else {
                // Login
                const password = prompt("🔒 SECURE ACCESS\n\nEnter Admin Password:\n(Hint: try 'admin')", "");
                
                if (password === "admin") {
                    isAdmin = true;
                    alert("🟢 ACCESS GRANTED!\n\nYou can now DRAG & DROP image files directly from your computer onto any photo to change it.\n\n(Or, just click the photo to paste a URL from the internet)");
                    document.body.classList.add('admin-mode-active');
                    adminToggle.innerText = "Logout Admin";
                    adminToggle.style.color = "#22c55e";
                } else if (password !== null) {
                    alert("❌ Incorrect Password.");
                }
            }
        });
    }

    // Standard Click listener for admin mode (URL prompt + reset)
    document.addEventListener('click', (e) => {
        if (isAdmin && e.target.tagName === 'IMG') {
            e.preventDefault();
            const originalSrc = e.target.getAttribute('data-original-src');
            
            const newUrl = prompt(
                "👑 ADMIN IMAGE EDITOR 👑\n\nYou can Drag & Drop local files, OR paste an image URL below:\n(Leave entirely blank and click OK to reset to the original photo)", 
                ""
            );
            
            if (newUrl !== null) { // If they didn't click Cancel
                if (newUrl.trim() === "") {
                    // Reset to original
                    localStorage.removeItem('custom_img_' + originalSrc);
                    e.target.src = originalSrc;
                } else {
                    // Save custom URL
                    localStorage.setItem('custom_img_' + originalSrc, newUrl.trim());
                    e.target.src = newUrl.trim();
                }
            }
        }
    });

});
