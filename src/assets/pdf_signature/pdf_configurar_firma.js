if (typeof pdfDoc === 'undefined') {
  let pdfDoc = null;

  let pageNum = 1;
  let pageIsRendering = false;
  let pageNumIsPending = null;
  
  const scale = 1.2,
  canvas = document.querySelector('#pdf_renderizado'),
  container = document.querySelector('#canvas_container'),
  ctx = canvas.getContext('2d');

  // Render the page
  const renderPage = num => {
    pageIsRendering = true;

    // Get page
    pdfDoc.getPage(num).then(page => {
      var outputScale = window.devicePixelRatio || 1;
      var viewport = page.getViewport({ scale });
      // Set scale
      if (page.getViewport(1).width > page.getViewport(1).height)
          viewport =  page.getViewport(0.80)

      container.width = canvas.width = Math.floor(viewport.width * outputScale);
      container.height = canvas.height = Math.floor(viewport.height * outputScale);
      canvas.style.width = Math.floor(viewport.width) + "px";
          canvas.style.height =  Math.floor(viewport.height) + "px";
      
      var transform = outputScale !== 1
        ? [outputScale, 0, 0, outputScale, 0, 0]
        : null;

      const renderCtx = {
        canvasContext: ctx,
        transform: transform,
        viewport: viewport
      };

      page.render(renderCtx).promise.then(() => {
        pageIsRendering = false;

        if (pageNumIsPending !== null) {
          renderPage(pageNumIsPending);
          pageNumIsPending = null;
        }
      });

      // Output current page
      document.querySelector('#page').textContent = num;
      document.querySelector('#page2').textContent = num;
      
      window.dispatchEvent(new CustomEvent('pdf-rendering', {detail: {}}));
    })
  };

  // Check for pages rendering
  const queueRenderPage = num => {
    if (pageIsRendering) {
      pageNumIsPending = num;
    } else {
      renderPage(num);
    }
  };

  // Show Prev Page
  const showPrevPage = () => {
    if (pageNum <= 1) {
      return;
    }
    pageNum--;
    queueRenderPage(pageNum);
    num.value=pageNum;
  };

  // Show Next Page
  const showNextPage = () => {
    if (pageNum >= pdfDoc.numPages) {
      return;
    }
    pageNum++;
    queueRenderPage(pageNum);
    num.value=pageNum;
  };

  // Get Document
  window.addEventListener('successpdf', (e) => {
    pdfjsLib
    .getDocument({data: e.detail.pdf_det})
    .promise.then(pdfDoc_ => {
      pdfDoc = pdfDoc_;

    document.querySelector('#pageci').textContent = pdfDoc.numPages;
    document.querySelector('#pagecv').textContent = pdfDoc.numPages;
    document.getElementById("load-page").click();
      renderPage(pageNum);
    })  .catch(err => {
      // Display error
      queueRenderPage(1);
      pageNum=1;
      num.value=pageNum;
    });
  });

  // Button Events
  document.querySelector('#prev-page').addEventListener('click', showPrevPage);
  document.querySelector('#next-page').addEventListener('click', showNextPage);

  var num = document.getElementById('num'); 
  num.addEventListener("change", function(){
    var nuevaPagina=parseInt(num.value);
    if (isNaN(nuevaPagina)) {
      queueRenderPage(1);
      pageNum=1;
      num.value=pageNum;
    }else{
      if( nuevaPagina <= pdfDoc.numPages){
        queueRenderPage(nuevaPagina);
        pageNum=nuevaPagina;
      }else{
        queueRenderPage(1);
      pageNum=1;
      num.value=pageNum;
      document.getElementById("reload-page").click();
      }
    }
  });
}