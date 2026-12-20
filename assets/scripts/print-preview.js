(function() {
  var printPreviewScale = 1;
  var printPreviewCalibration = 1;
  var printPreviewPaginationFrame = null;
  var printPreviewResizeTimer = null;
  var printPreviewPageGap = 24;

  function getPrintPreviewCalibrationKey() {
    return [
      'printPreviewCalibration',
      window.screen.width + 'x' + window.screen.height,
      window.devicePixelRatio || 1
    ].join(':');
  }

  function loadPrintPreviewCalibration() {
    var value = parseFloat(window.localStorage.getItem(getPrintPreviewCalibrationKey()));
    return Number.isFinite(value) && value >= 0.5 && value <= 1.5 ? value : 1;
  }

  function getPrintPreviewCalibrationOffset() {
    return Math.round(210 - (210 / printPreviewCalibration));
  }

  function updatePrintPreviewCalibrationValue() {
    var value = document.querySelector('[data-print-calibration-number]');
    if (!value) return;

    var offset = getPrintPreviewCalibrationOffset();
    value.textContent = offset > 0 ? '+' + offset : String(offset);
  }

  function adjustCalibrationValue(direction) {
    var offset = getPrintPreviewCalibrationOffset();
    offset += direction === 'down' ? -1 : 1;
    offset = Math.max(-210, Math.min(70, offset));

    printPreviewCalibration = 210 / (210 - offset);
    window.localStorage.setItem(getPrintPreviewCalibrationKey(), printPreviewCalibration);
    updatePrintPreviewCalibrationValue();
    setPrintPreviewScale(1);
  }

  function resetPrintPreviewCalibration() {
    printPreviewCalibration = 1;
    window.localStorage.removeItem(getPrintPreviewCalibrationKey());

    updatePrintPreviewCalibrationValue();
    setPrintPreviewScale(1);
  }

  function setPrintPreviewScale(scale) {
    printPreviewScale = Math.max(0.5, Math.min(2, Math.round(scale * 10) / 10));

    var main = document.getElementById('_main');
    if (main) main.style.zoom = printPreviewScale * printPreviewCalibration;

    var toolbar = document.getElementById('_printPreviewToolbar');
    if (!toolbar) return;

    toolbar.querySelector('[data-print-zoom-value]').textContent = Math.round(printPreviewScale * 100) + '%';
    toolbar.querySelector('[data-print-zoom="out"]').disabled = printPreviewScale <= 0.5;
    toolbar.querySelector('[data-print-zoom="in"]').disabled = printPreviewScale >= 2;
  }

  function clearPrintPreviewPagination() {
    document.querySelectorAll('.print-preview-page-sheet, .print-preview-page-break-spacer').forEach(function(element) {
      element.remove();
    });

    var main = document.getElementById('_main');
    if (!main) return;
    main.style.removeProperty('height');
    main.removeAttribute('data-print-preview-pages');
  }

  function measurePrintPreviewPageHeight() {
    var measure = document.createElement('div');
    measure.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;height:297mm;width:1px;';
    document.body.appendChild(measure);
    var height = measure.offsetHeight;
    measure.remove();
    return height;
  }

  function getPrintPreviewGeometry(element, main, scale) {
    var rect = element.getBoundingClientRect();
    var mainRect = main.getBoundingClientRect();
    return {
      top: (rect.top - mainRect.top) / scale,
      bottom: (rect.bottom - mainRect.top) / scale,
      height: rect.height / scale
    };
  }

  function getPrintPreviewBreakTarget(card) {
    var previous = card.previousElementSibling;
    if (previous && previous.classList.contains('npb')) return previous;
    return card;
  }

  function addPrintPreviewBreakBefore(target, offset) {
    if (!target || !target.parentNode || offset <= 0) return;
    var spacer = document.createElement('div');
    spacer.className = 'print-preview-page-break-spacer';
    spacer.setAttribute('aria-hidden', 'true');
    spacer.style.height = Math.ceil(offset) + 'px';
    target.parentNode.insertBefore(spacer, target);
  }

  function renderPrintPreviewPageSheets(main, pageCount, pageHeight, pageGap) {
    var totalHeight = (pageCount * pageHeight) + ((pageCount - 1) * pageGap);
    main.style.height = Math.ceil(totalHeight) + 'px';
    main.setAttribute('data-print-preview-pages', String(pageCount));

    for (var pageIndex = pageCount - 1; pageIndex >= 0; pageIndex -= 1) {
      var sheet = document.createElement('div');
      sheet.className = 'print-preview-page-sheet';
      sheet.setAttribute('aria-hidden', 'true');
      sheet.setAttribute('data-page-label', (pageIndex + 1) + ' / ' + pageCount);
      sheet.style.top = (pageIndex * (pageHeight + pageGap)) + 'px';
      main.insertBefore(sheet, main.firstChild);
    }
  }

  function paginatePrintPreview() {
    if (!document.body.classList.contains('print-preview')) return;

    clearPrintPreviewPagination();
    var main = document.getElementById('_main');
    if (!main) return;

    var pageHeight = measurePrintPreviewPageHeight();
    var pageGap = printPreviewPageGap;
    var pagePeriod = pageHeight + pageGap;
    var mainRect = main.getBoundingClientRect();
    var scale = main.offsetWidth > 0 ? mainRect.width / main.offsetWidth : 1;
    var mainStyle = window.getComputedStyle(main);
    var paddingTop = parseFloat(mainStyle.paddingTop) || 0;
    var paddingBottom = parseFloat(mainStyle.paddingBottom) || 0;
    var contentHeight = pageHeight - paddingTop - paddingBottom;
    var selector = [
      '.resume-project-item',
      '.resume-work-item',
      '.resume-education-item',
      '.resume-volunteer-item',
      '.awards-item',
      '.certificates-item',
      'blockquote.reference',
      '.layout-portfolio .column-3-0 > section > section'
    ].join(',');
    var cards = Array.prototype.slice.call(document.querySelectorAll(selector));

    cards.sort(function(a, b) {
      var aRect = getPrintPreviewGeometry(a, main, scale);
      var bRect = getPrintPreviewGeometry(b, main, scale);
      return aRect.top - bRect.top || a.getBoundingClientRect().left - b.getBoundingClientRect().left;
    });

    // CSS multi-column layout reflows the whole Portfolio independently of
    // DOM spacers. Show its A4 boundaries, but leave card placement to the
    // browser's real paged-media engine. Single-column previews can safely
    // move an entire card to the next synthetic sheet.
    if (!document.body.classList.contains('print-2col')) {
      cards.forEach(function(card) {
        var target = getPrintPreviewBreakTarget(card);
        var targetGeometry = getPrintPreviewGeometry(target, main, scale);
        var cardGeometry = getPrintPreviewGeometry(card, main, scale);
        if (cardGeometry.height > contentHeight) return;

        var pageIndex = Math.max(0, Math.floor(targetGeometry.top / pagePeriod));
        var pageStart = pageIndex * pagePeriod;
        var contentBottom = pageStart + pageHeight - paddingBottom;
        var nextContentTop = pageStart + pagePeriod + paddingTop;

        if (cardGeometry.bottom > contentBottom + 0.5) {
          addPrintPreviewBreakBefore(target, nextContentTop - targetGeometry.top);
        }
      });
    }

    var contentBottom = 0;
    Array.prototype.forEach.call(main.querySelectorAll('article, article *, footer, footer *'), function(element) {
      if (element.classList.contains('print-preview-page-sheet')) return;
      var geometry = getPrintPreviewGeometry(element, main, scale);
      if (geometry.height > 0) contentBottom = Math.max(contentBottom, geometry.bottom);
    });
    var pageCount = Math.max(1, Math.floor(Math.max(0, contentBottom - 0.5) / pagePeriod) + 1);
    renderPrintPreviewPageSheets(main, pageCount, pageHeight, pageGap);
  }

  function schedulePrintPreviewPagination(enabled) {
    if (!enabled) {
      clearPrintPreviewPagination();
      return;
    }

    if (printPreviewPaginationFrame) window.cancelAnimationFrame(printPreviewPaginationFrame);
    printPreviewPaginationFrame = window.requestAnimationFrame(function() {
      var fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
      fontsReady.then(function() {
        printPreviewPaginationFrame = window.requestAnimationFrame(paginatePrintPreview);
      });
    });
  }

  function selectPrintPreviewContent(event) {
    if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'a') return;

    var activeElement = document.activeElement;
    if (activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(activeElement.tagName)) return;

    var main = document.getElementById('_main');
    if (!main) return;

    event.preventDefault();
    var selection = window.getSelection();
    var range = document.createRange();
    range.selectNodeContents(main);
    selection.removeAllRanges();
    selection.addRange(range);
  }

  function syncPrintPreviewToolbar(enabled) {
    var toolbar = document.getElementById('_printPreviewToolbar');

    if (!enabled) {
      if (toolbar) {
        toolbar.remove();
        document.removeEventListener('keydown', selectPrintPreviewContent);
      }
      var main = document.getElementById('_main');
      if (main) main.style.removeProperty('zoom');
      return;
    }

    if (!toolbar) {
      toolbar = document.createElement('div');
      toolbar.id = '_printPreviewToolbar';
      toolbar.className = 'print-preview-toolbar';
      toolbar.setAttribute('role', 'toolbar');
      toolbar.setAttribute('aria-label', '인쇄 미리보기 확대 및 축소');
      toolbar.innerHTML =
        '<div class="print-preview-control-group" aria-label="확대 및 축소">' +
          '<span class="print-preview-control-icon icon-search" aria-hidden="true" title="확대 및 축소"></span>' +
          '<button type="button" data-print-zoom="out" aria-label="축소" title="축소">&minus;</button>' +
          '<button type="button" class="print-preview-zoom-value" data-print-zoom-value aria-label="100%로 초기화" title="100%로 초기화">100%</button>' +
          '<button type="button" data-print-zoom="in" aria-label="확대" title="확대">+</button>' +
        '</div>' +
        '<div class="print-preview-control-group print-preview-calibration-group" aria-label="실측 보정">' +
          '<span class="print-preview-control-icon icon-file-empty" aria-hidden="true" title="실측 보정"></span>' +
          '<button type="button" data-print-calibration-adjust="down" aria-label="화면 크기를 1mm 줄임" title="화면 크기를 1mm 줄임">&minus;</button>' +
          '<button type="button" class="print-preview-calibration-measurement" data-print-calibration-value aria-label="실측 보정을 0mm로 초기화" title="실측 보정을 0mm로 초기화">' +
            '<span data-print-calibration-number>0</span>' +
            '<span>mm</span>' +
          '</button>' +
          '<button type="button" data-print-calibration-adjust="up" aria-label="화면 크기를 1mm 늘림" title="화면 크기를 1mm 늘림">+</button>' +
        '</div>';
      document.body.appendChild(toolbar);
      document.addEventListener('keydown', selectPrintPreviewContent);

      toolbar.addEventListener('click', function(event) {
        var action = event.target.getAttribute('data-print-zoom');
        var calibrationAction = event.target.getAttribute('data-print-calibration-adjust');
        if (action === 'out') setPrintPreviewScale(printPreviewScale - 0.1);
        if (action === 'in') setPrintPreviewScale(printPreviewScale + 0.1);
        if (calibrationAction) adjustCalibrationValue(calibrationAction);
        if (event.target.hasAttribute('data-print-zoom-value')) setPrintPreviewScale(1);
        if (event.target.closest('[data-print-calibration-value]')) resetPrintPreviewCalibration();
      });
    }

    printPreviewCalibration = loadPrintPreviewCalibration();
    updatePrintPreviewCalibrationValue();
    setPrintPreviewScale(printPreviewScale);
  }

  function syncPrintPreviewStyles(enabled) {
    var styleId = '_printPreviewStyles';
    var existingStyle = document.getElementById(styleId);

    if (!enabled) {
      if (existingStyle) existingStyle.remove();
      return;
    }

    var printRules = [];
    Array.prototype.forEach.call(document.styleSheets, function(styleSheet) {
      if (existingStyle && styleSheet === existingStyle.sheet) return;

      try {
        Array.prototype.forEach.call(styleSheet.cssRules || [], function(rule) {
          if (rule.type === CSSRule.MEDIA_RULE && rule.media.mediaText.indexOf('print') !== -1) {
            Array.prototype.forEach.call(rule.cssRules, function(printRule) {
              printRules.push(printRule.cssText);
            });
          }
        });
      } catch (error) {
        // Cross-origin stylesheets do not expose cssRules.
      }
    });

    if (!existingStyle) {
      existingStyle = document.createElement('style');
      existingStyle.id = styleId;
      document.head.appendChild(existingStyle);
    }
    existingStyle.textContent = printRules.join('\n');
  }

  function applyPrintQueryOptions() {
    var isLocalHost = window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost';
    if (!isLocalHost) return;

    var params = new URLSearchParams(window.location.search || '');
    var printParam = (params.get('print') || '').toLowerCase();
    var colsParam = (params.get('cols') || '').toLowerCase();
    var printPreviewEnabled = printParam === '1' || printParam === 'true' || printParam === 'yes';

    if (printPreviewEnabled) {
      document.body.classList.add('print-preview');
    } else {
      document.body.classList.remove('print-preview');
    }
    syncPrintPreviewStyles(printPreviewEnabled);
    syncPrintPreviewToolbar(printPreviewEnabled);

    // Optional: force portfolio print to 2 columns at runtime.
    if (colsParam === '2' && document.body) {
      document.body.classList.add('print-2col');
    } else {
      document.body.classList.remove('print-2col');
    }
    schedulePrintPreviewPagination(printPreviewEnabled);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyPrintQueryOptions);
  } else {
    applyPrintQueryOptions();
  }

  var pushState = document.getElementById('_pushState');
  if (pushState) {
    pushState.addEventListener('hy-push-state-load', applyPrintQueryOptions);
  }

  window.addEventListener('resize', function() {
    if (!document.body.classList.contains('print-preview')) return;
    window.clearTimeout(printPreviewResizeTimer);
    printPreviewResizeTimer = window.setTimeout(function() {
      schedulePrintPreviewPagination(true);
    }, 100);
  });

  window.addEventListener('beforeprint', function() {
    clearPrintPreviewPagination();
  });

  window.addEventListener('afterprint', function() {
    if (document.body.classList.contains('print-preview')) {
      schedulePrintPreviewPagination(true);
    }
  });
})();
