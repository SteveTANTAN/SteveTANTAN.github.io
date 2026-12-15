(function () {
    'use strict';

    if (typeof window.mediumZoom !== 'function') return;

    const images = document.querySelectorAll('#publication-list-view .publication-visual > img');
    const highResolutionSources = {
        'ReasonLens.webp': 'ReasonLens.webp?v=20261215',
        'TIDE.webp': 'TIDE.webp?v=20261215',
        'KaleidoKV.webp': 'KaleidoKV.webp',
        'SkillZip.webp': 'SkillZip.webp',
        'BlindStep.webp': 'BlindStep.webp',
        'HyperAgent.jpg': 'HyperAgent.webp',
        'DocTrace.jpg': 'DocTrace.webp',
        'BioWave.jpg': 'BioWave.webp',
        'PrivGemo.jpg': 'PrivGemo.webp',
        'RGVQ.jpg': 'RGVQ.webp',
        'PRoH.png': 'PRoH.webp',
        'Hydra.png': 'Hydra.webp',
        'PoG_homepage.png': 'PoG.webp',
        'CIKM.jpg': 'CIKM.webp'
    };
    const mobileList = window.matchMedia('(max-width: 767px)').matches;
    // Zoom reuses the list image: desktop HD, mobile thumbnail.
    // MemoTime deliberately retains its existing image at both sizes.
    images.forEach(function (image) {
        const filename = new URL(image.src).pathname.split('/').pop();
        if (!mobileList && highResolutionSources[filename]) {
            const source = './assets/img/hd/' + highResolutionSources[filename];
            image.decoding = 'async';
            image.loading = 'eager';
            image.src = source;
        }
    });
    const zoom = window.mediumZoom(images, {
        margin: 24,
        background: 'rgba(255, 255, 255, 0.94)'
    });
    const animatedStyles = new Map();

    images.forEach(function (image) {
        image.tabIndex = 0;
        image.setAttribute('role', 'button');
        image.setAttribute('aria-label', 'Enlarge ' + image.alt);
        image.setAttribute('aria-expanded', 'false');
        image.addEventListener('click', function (event) {
            // Keep image previews separate from the card's publication link.
            event.preventDefault();
            event.stopPropagation();
            zoom.toggle({ target: image });
        });
        image.addEventListener('keydown', function (event) {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                zoom.toggle({ target: image });
            }
            if (event.key === 'Tab') zoom.close();
        });
    });

    zoom.on('open', function (event) {
        const width = document.documentElement.clientWidth;
        const height = document.documentElement.clientHeight;
        const mobile = window.matchMedia('(max-width: 767px)').matches;
        zoom.update({
            margin: mobile ? 12 : 0,
            container: mobile ? null : {
                width: width,
                height: height,
                left: width * 0.125,
                right: width * 0.125,
                top: height * 0.125,
                bottom: height * 0.125
            }
        });
        event.target.setAttribute('aria-expanded', 'true');
    });
    zoom.on('opened', function () {
        // The library's visual clone should not duplicate the keyboard control.
        document.querySelectorAll('.medium-zoom-image--opened').forEach(function (clone) {
            clone.tabIndex = -1;
            clone.setAttribute('aria-hidden', 'true');
            // Safari can upscale a thumbnail-sized compositing layer. Render at
            // the final dimensions once the transform animation has finished.
            const bounds = clone.getBoundingClientRect();
            animatedStyles.set(clone, clone.style.cssText);
            clone.style.setProperty('transition', 'none', 'important');
            clone.style.transform = 'none';
            clone.style.willChange = 'auto';
            clone.style.left = (bounds.left + window.scrollX) + 'px';
            clone.style.top = (bounds.top + window.scrollY) + 'px';
            clone.style.width = bounds.width + 'px';
            clone.style.height = bounds.height + 'px';
            clone.style.maxWidth = 'none';
            clone.style.maxHeight = 'none';
        });
    });
    zoom.on('close', function () {
        animatedStyles.forEach(function (cssText, clone) {
            // Restore the equivalent transformed geometry before animating back.
            clone.style.cssText = cssText;
            clone.style.setProperty('transition', 'none', 'important');
            void clone.offsetWidth;
            clone.style.removeProperty('transition');
            clone.style.transform = '';
        });
        animatedStyles.clear();
    });
    zoom.on('closed', function (event) {
        event.target.setAttribute('aria-expanded', 'false');
    });
})();
