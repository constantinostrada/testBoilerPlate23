/**
 * testBoilerPlate23 - Main JavaScript
 * A production-ready HTML/CSS boilerplate project
 */

(function() {
    'use strict';

    // DOM Elements
    const navToggle = document.querySelector('.nav__toggle');
    const navMenu = document.querySelector('.nav__menu');
    const navLinks = document.querySelectorAll('.nav__link');

    // Initialize the application
    function init() {
        setupMobileNavigation();
        setupSmoothScrolling();
        setupAccessibility();
        console.log('testBoilerPlate23 initialized successfully!');
    }

    /**
     * Mobile Navigation Toggle
     */
    function setupMobileNavigation() {
        if (navToggle && navMenu) {
            navToggle.addEventListener('click', function() {
                const isActive = navMenu.classList.contains('is-active');
                
                if (isActive) {
                    closeMenu();
                } else {
                    openMenu();
                }
            });

            // Close menu when clicking on nav links
            navLinks.forEach(function(link) {
                link.addEventListener('click', function() {
                    closeMenu();
                });
            });

            // Close menu when clicking outside
            document.addEventListener('click', function(event) {
                const isClickInsideNav = navToggle.contains(event.target) || navMenu.contains(event.target);
                
                if (!isClickInsideNav && navMenu.classList.contains('is-active')) {
                    closeMenu();
                }
            });

            // Close menu on escape key
            document.addEventListener('keydown', function(event) {
                if (event.key === 'Escape' && navMenu.classList.contains('is-active')) {
                    closeMenu();
                    navToggle.focus();
                }
            });
        }
    }

    /**
     * Open mobile menu
     */
    function openMenu() {
        navMenu.classList.add('is-active');
        navToggle.setAttribute('aria-expanded', 'true');
        navToggle.setAttribute('aria-label', 'Close navigation menu');
        
        // Animate hamburger lines
        const lines = navToggle.querySelectorAll('.nav__toggle-line');
        if (lines.length >= 3) {
            lines[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
            lines[1].style.opacity = '0';
            lines[2].style.transform = 'rotate(-45deg) translate(7px, -6px)';
        }
    }

    /**
     * Close mobile menu
     */
    function closeMenu() {
        navMenu.classList.remove('is-active');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.setAttribute('aria-label', 'Toggle navigation menu');
        
        // Reset hamburger lines
        const lines = navToggle.querySelectorAll('.nav__toggle-line');
        if (lines.length >= 3) {
            lines[0].style.transform = '';
            lines[1].style.opacity = '';
            lines[2].style.transform = '';
        }
    }

    /**
     * Smooth scrolling for anchor links
     */
    function setupSmoothScrolling() {
        const anchorLinks = document.querySelectorAll('a[href^="#"]');
        
        anchorLinks.forEach(function(link) {
            link.addEventListener('click', function(e) {
                const href = this.getAttribute('href');
                
                // Skip empty hash links
                if (href === '#' || href === '#!') {
                    return;
                }
                
                const target = document.querySelector(href);
                
                if (target) {
                    e.preventDefault();
                    
                    const headerHeight = document.querySelector('.header')?.offsetHeight || 0;
                    const targetPosition = target.offsetTop - headerHeight - 20;
                    
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                    
                    // Update URL without jumping
                    history.pushState(null, '', href);
                    
                    // Focus the target for accessibility
                    target.setAttribute('tabindex', '-1');
                    target.focus();
                }
            });
        });
    }

    /**
     * Setup accessibility enhancements
     */
    function setupAccessibility() {
        // Add skip link functionality
        addSkipLink();
        
        // Enhance keyboard navigation
        setupKeyboardNavigation();
        
        // Set up focus management
        setupFocusManagement();
    }

    /**
     * Add skip to main content link
     */
    function addSkipLink() {
        const skipLink = document.createElement('a');
        skipLink.href = '#main';
        skipLink.textContent = 'Skip to main content';
        skipLink.className = 'skip-link sr-only';
        skipLink.style.cssText = `
            position: absolute;
            top: -40px;
            left: 6px;
            background: var(--primary-color, #007bff);
            color: white;
            padding: 8px;
            text-decoration: none;
            border-radius: 0 0 4px 4px;
            z-index: 10000;
            transition: top 0.3s;
        `;
        
        // Show on focus
        skipLink.addEventListener('focus', function() {
            this.style.top = '0';
            this.classList.remove('sr-only');
        });
        
        // Hide on blur
        skipLink.addEventListener('blur', function() {
            this.style.top = '-40px';
            this.classList.add('sr-only');
        });
        
        // Add click functionality
        skipLink.addEventListener('click', function(e) {
            e.preventDefault();
            const main = document.querySelector('main') || document.querySelector('#main');
            if (main) {
                main.setAttribute('tabindex', '-1');
                main.focus();
                main.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
        
        document.body.insertBefore(skipLink, document.body.firstChild);
    }

    /**
     * Enhanced keyboard navigation
     */
    function setupKeyboardNavigation() {
        // Add keyboard support for custom interactive elements
        const interactiveElements = document.querySelectorAll('[role="button"]:not(button)');
        
        interactiveElements.forEach(function(element) {
            element.addEventListener('keydown', function(e) {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    element.click();
                }
            });
        });
    }

    /**
     * Focus management
     */
    function setupFocusManagement() {
        // Trap focus in modals (if any are added later)
        // Add visible focus indicators for keyboard users
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Tab') {
                document.body.classList.add('keyboard-navigation');
            }
        });
        
        document.addEventListener('mousedown', function() {
            document.body.classList.remove('keyboard-navigation');
        });
        
        // Add CSS for keyboard focus
        const style = document.createElement('style');
        style.textContent = `
            .keyboard-navigation *:focus {
                outline: 2px solid var(--primary-color, #007bff) !important;
                outline-offset: 2px !important;
            }
            
            .keyboard-navigation .btn:focus {
                box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.25) !important;
            }
        `;
        document.head.appendChild(style);
    }

    /**
     * Utility function: Debounce
     */
    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = function() {
                clearTimeout(timeout);
                func.apply(this, args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    /**
     * Utility function: Throttle
     */
    function throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    /**
     * Performance monitoring
     */
    function logPerformance() {
        if (window.performance && window.performance.timing) {
            const timing = window.performance.timing;
            const domContentLoaded = timing.domContentLoadedEventEnd - timing.navigationStart;
            const windowLoaded = timing.loadEventEnd - timing.navigationStart;
            
            console.log('Performance Metrics:');
            console.log(`DOM Content Loaded: ${domContentLoaded}ms`);
            console.log(`Window Loaded: ${windowLoaded}ms`);
        }
    }

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Log performance metrics when page is fully loaded
    window.addEventListener('load', logPerformance);

    // Export utilities for potential use by other scripts
    window.testBoilerPlate23 = {
        debounce: debounce,
        throttle: throttle,
        openMenu: openMenu,
        closeMenu: closeMenu
    };

})();