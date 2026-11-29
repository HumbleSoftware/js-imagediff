var isNode    = typeof module !== 'undefined';
var Canvas    = isNode && require('canvas');
// IMAGEDIFF_LIBRARY (a path from the repository root) tests a built file
// instead of the source, e.g. IMAGEDIFF_LIBRARY=imagediff.min.js npm test.
var imagediff = imagediff || require(
  require('path').join(__dirname, '..', process.env.IMAGEDIFF_LIBRARY || 'js/imagediff.js')
);

describe('ImageUtils', function() {

  var
    OBJECT            = 'object',
    TYPE_CANVAS       = '[object HTMLCanvasElement]';

  function getContext (width, height) {
    var
      canvas = imagediff.createCanvas(width, height),
      context = canvas.getContext('2d');
    return context;
  }

  function newImage () {
    return isNode ? new Canvas.Image() : new Image();
  }

  function loadImage(image, src, callback) {
    image.src = src;
    var interval = setInterval(function () {
      if (image.complete) {
        clearInterval(interval);
        callback();
      }
    }, 10);
  }

  beforeEach(function () {
    jasmine.addMatchers(imagediff.jasmine);
  });

  // Creation Testing
  describe('Creation', function () {

    it('should create a canvas', function () {
      var
        canvas = imagediff.createCanvas();
      expect(typeof canvas).toEqual(OBJECT);
      expect(Object.prototype.toString.apply(canvas)).toEqual(TYPE_CANVAS);
    });

    it('should create a canvas with dimensions', function () {
      var
        canvas = imagediff.createCanvas(10, 20);
      expect(typeof canvas).toEqual(OBJECT);
      expect(Object.prototype.toString.apply(canvas)).toEqual(TYPE_CANVAS);
      expect(canvas.width).toEqual(10);
      expect(canvas.height).toEqual(20);
    });

    it('should create an imagedata object', function () {
      var
        imageData = imagediff.createImageData(10, 10);
      expect(typeof imageData).toEqual(OBJECT);
      expect(imageData.width).toBeDefined();
      expect(imageData.height).toBeDefined();
      expect(imageData.data).toBeDefined();
    });
  });


  // Types Testing
  describe('Types', function () {

    // Checking
    describe('Checking', function () {
      var
        image = newImage(),
        canvas = imagediff.createCanvas(30, 30),
        context = canvas.getContext('2d'),
        imageData = context.createImageData(30, 30);

      function testType (type, object) {
        return function () {
          expect(imagediff[type](null)).toEqual(false);
          expect(imagediff[type]('')).toEqual(false);
          expect(imagediff[type]({})).toEqual(false);
          expect(imagediff[type](object)).toEqual(true);
        };
      }

      it('should check Image type',     testType('isImage', image));
      it('should check Canvas type',    testType('isCanvas', canvas));
      it('should check 2DContext type', testType('isContext', context));
      it('should check ImageData type', testType('isImageData', imageData));
      it('should check for any of the image types', function () {
        expect(imagediff.isImageType(null)).toEqual(false);
        expect(imagediff.isImageType('')).toEqual(false);
        expect(imagediff.isImageType({})).toEqual(false);
        expect(imagediff.isImageType(image)).toEqual(true);
        expect(imagediff.isImageType(canvas)).toEqual(true);
        expect(imagediff.isImageType(context)).toEqual(true);
        expect(imagediff.isImageType(imageData)).toEqual(true);
      });
    });

    // Conversion
    describe('Conversion', function () {

      var
        image = newImage(),
        imageData;

      beforeAll(function (done) {
        loadImage(image, 'spec/images/checkmark.png', done);
      });

      it('should convert Image to ImageData', function () {
        var
          canvas = imagediff.createCanvas(image.width, image.height),
          context = canvas.getContext('2d'),
          result = imagediff.toImageData(image);

        context.drawImage(image, 0, 0);
        imageData = context.getImageData(0, 0, image.width, image.height);
        expect(result).toBeImageData();
        expect(result).toImageDiffEqual(imageData);
      });

      it('should convert Canvas to ImageData', function () {
        var
          canvas = imagediff.createCanvas(image.width, image.height),
          context = canvas.getContext('2d'),
          result;

        context.drawImage(image, 0, 0);
        result = imagediff.toImageData(canvas);
        expect(result).toBeImageData();
        expect(result).toImageDiffEqual(imageData);
      });

      it('should convert Context to ImageData', function () {
        var
          canvas = imagediff.createCanvas(image.width, image.height),
          context = canvas.getContext('2d'),
          result = imagediff.toImageData(context);
        expect(result).toBeImageData();
      });

      it('should copy ImageData to new ImageData', function () {
        result = imagediff.toImageData(imageData);
        expect(result).toBeImageData();
        expect(result).toImageDiffEqual(imageData);
        expect(imageData !== result).toBeTruthy();
      });

      it('should fail on non-ImageType', function () {
        expect(function () { imagediff.toImageData() }).toThrow();
        expect(function () { imagediff.toImageData('') }).toThrow();
        expect(function () { imagediff.toImageData({}) }).toThrow();
      });
    });
  });


  // Equals Testing
  describe('Equals', function () {

    var context, a, b;

    beforeEach(function () {
      context = getContext(2, 2);
      a = context.createImageData(2, 2);
    });

    it('should not be equal for equal ImageData', function () {
      b = context.createImageData(2, 2);
      expect(imagediff.equal(a, b)).toEqual(true);
    });

    it('should not be equal when one ImageData is of different width', function () {
      b = context.createImageData(3, 2);
      expect(imagediff.equal(a, b)).toEqual(false);
      expect(imagediff.equal(b, a)).toEqual(false);
    });

    it('should not be equal when one ImageData is of different height', function () {
      b = context.createImageData(2, 3);
      expect(imagediff.equal(a, b)).toEqual(false);
      expect(imagediff.equal(b, a)).toEqual(false);
    });

    it('should not be equal when one ImageData data array differs', function () {
      b = context.createImageData(2, 2);
      b.data[0] = 100;
      expect(imagediff.equal(a, b)).toEqual(false);
    });

    it('should be equal within optional tolerance', function () {
      b = context.createImageData(2, 2);
      b.data[0] = 100;
      expect(imagediff.equal(a, b, 101)).toEqual(true);
    });

    it('should be equal optional tolerance', function () {
      b = context.createImageData(2, 2);
      b.data[0] = 100;
      expect(imagediff.equal(a, b, 100)).toEqual(true);
    });

    it('should not be equal outside tolerance', function () {
      b = context.createImageData(2, 2);
      b.data[0] = 100;
      expect(imagediff.equal(a, b, 5)).toEqual(false);
    });

    it('should be equal for identical images with a negative tolerance, as in 2.0.0', function () {
      b = context.createImageData(2, 2);
      expect(imagediff.equal(a, b, -1)).toEqual(true);
      expect(imagediff.equal(a, b, { maxPixelDifference: -1, maxAverageDifference: -1 })).toEqual(true);
    });

    describe('with tolerance options', function () {

      // a is 2x2 and all zero: 16 channels, so one channel off by 255 is an
      // average difference of 1/16.

      beforeEach(function () {
        b = context.createImageData(2, 2);
      });

      it('should match exactly with neither option', function () {
        expect(imagediff.equal(a, b, {})).toEqual(true);
        expect(imagediff.equal(a, b, null)).toEqual(true);
        b.data[0] = 1;
        expect(imagediff.equal(a, b, {})).toEqual(false);
        expect(imagediff.equal(a, b, null)).toEqual(false);
      });

      it('should limit each channel with maxPixelDifference, as a fraction of 255', function () {
        b.data[0] = 10;
        expect(imagediff.equal(a, b, { maxPixelDifference: 10 / 255 })).toEqual(true);
        b.data[0] = 11;
        expect(imagediff.equal(a, b, { maxPixelDifference: 10 / 255 })).toEqual(false);
      });

      it('should not limit the average with only maxPixelDifference', function () {
        var i;
        for (i = 0; i < b.data.length; i++) b.data[i] = 10;
        expect(imagediff.equal(a, b, { maxPixelDifference: 10 / 255 })).toEqual(true);
      });

      it('should limit the average with maxAverageDifference', function () {
        b.data[0] = 255;
        expect(imagediff.equal(a, b, { maxAverageDifference: 1 / 16 })).toEqual(true);
        expect(imagediff.equal(a, b, { maxAverageDifference: 0.06 })).toEqual(false);
      });

      it('should not limit any one channel with only maxAverageDifference', function () {
        b.data[0] = 255;
        expect(imagediff.equal(a, b, { maxAverageDifference: 0.1 })).toEqual(true);
      });

      it('should ignore options that are not numbers, or are NaN', function () {
        b.data[0] = 1;
        expect(imagediff.equal(a, b, { maxPixelDifference: NaN })).toEqual(false);
        expect(imagediff.equal(a, b, { maxAverageDifference: NaN })).toEqual(false);
        expect(imagediff.equal(a, b, { maxPixelDifference: '0.5' })).toEqual(false);
        b.data[0] = 255;
        expect(imagediff.equal(a, b, { maxPixelDifference: 0.5, maxAverageDifference: NaN })).toEqual(false);
      });

      it('should count the alpha channel', function () {
        b.data[3] = 255;
        expect(imagediff.equal(a, b, { maxAverageDifference: 0.06 })).toEqual(false);
        expect(imagediff.equal(a, b, { maxPixelDifference: 0.5 })).toEqual(false);
      });

      it('should apply both limits when both are given', function () {
        var
          options = { maxPixelDifference: 0.05, maxAverageDifference: 0.01 },
          i;

        // 12 is within 5% of 255 (12.75), and 12 / (255 * 16) is within 1%.
        b.data[0] = 12;
        expect(imagediff.equal(a, b, options)).toEqual(true);
        // 13 is past the per-channel limit, though the average is small.
        b.data[0] = 13;
        expect(imagediff.equal(a, b, options)).toEqual(false);
        // 5 in every channel is within each channel's limit, not the average.
        for (i = 0; i < b.data.length; i++) b.data[i] = 5;
        expect(imagediff.equal(a, b, options)).toEqual(false);
      });

      it('should not be equal for different sizes', function () {
        b = context.createImageData(3, 2);
        expect(imagediff.equal(a, b, { maxPixelDifference: 1, maxAverageDifference: 1 })).toEqual(false);
      });

      it('should work with toImageDiffEqual', function () {
        b.data[0] = 255;
        expect(a).toImageDiffEqual(b, { maxAverageDifference: 0.1 });
        expect(a).not.toImageDiffEqual(b, { maxAverageDifference: 0.01 });
        expect(a).not.toImageDiffEqual(b, {});
      });
    });
  });


  // Diff Testing
  describe('Diff', function () {

    var a, b, c, d;

    describe('Geometry', function () {

      it('should be square, 1x1', function () {
        a = imagediff.createImageData(1, 1),
        b = imagediff.createImageData(1, 1),
        c = imagediff.diff(a, b);

        expect(c.width).toEqual(1);
        expect(c.height).toEqual(1);
      });

      it('should be square, 2x2', function () {
        a = imagediff.createImageData(1, 2),
        b = imagediff.createImageData(2, 1),
        c = imagediff.diff(a, b);

        expect(c.width).toEqual(2);
        expect(c.height).toEqual(2);
      });

      it('should be rectangular, 1x2', function () {
        a = imagediff.createImageData(1, 2),
        b = imagediff.createImageData(1, 1),
        c = imagediff.diff(a, b);

        expect(c.width).toEqual(1);
        expect(c.height).toEqual(2);
      });

      it('should be rectangular, 2x1', function () {
        a = imagediff.createImageData(2, 1),
        b = imagediff.createImageData(1, 1),
        c = imagediff.diff(a, b);

        expect(c.width).toEqual(2);
        expect(c.height).toEqual(1);
      });
    });

    describe('Difference', function () {

      it('should be black', function () {
        a = imagediff.createImageData(1, 1),
        b = imagediff.createImageData(1, 1),
        c = imagediff.diff(a, b);

        d = imagediff.createImageData(1, 1);
        d.data[3] = 255;

        expect(c).toImageDiffEqual(d);
      });

      it('should calculate difference', function () {
        a = imagediff.createImageData(1, 1),
        a.data[1] = 200,
        b = imagediff.createImageData(1, 1),
        b.data[1] = 158,
        c = imagediff.diff(a, b),

        d = imagediff.createImageData(1, 1);
        d.data[1] = 42;
        d.data[3] = 255;

        expect(c).toImageDiffEqual(d);
      });

      it('should calculate color difference with adjusted lightness', function () {
        a = imagediff.createImageData(1, 1),
        a.data[1] = 200;
        b = imagediff.createImageData(1, 1),
        b.data[1] = 158;
        c = imagediff.diff(a, b, {lightboost: 155});

        d = imagediff.createImageData(1, 1);
        // a-b + 155
        d.data[1] = 197;
        d.data[3] = 255;

        expect(c).toImageDiffEqual(d);
      });

      it('should center images of unequal size', function () {
        a = imagediff.createImageData(3, 3),
        b = imagediff.createImageData(1, 1),
        b.data[1] = 21;
        c = imagediff.diff(a, b);

        d = imagediff.createImageData(3, 3);
        // 4 * (rowPos * imageWidth + columnPos) + rgbPos
        d.data[4 * (1 * 3 + 1) + 1] = 21;
        // set alpha
        Array.prototype.forEach.call(d.data, function (value, i) {
          if (i % 4 === 3) {
            d.data[i] = 255;
          }
        });

        expect(c).toImageDiffEqual(d);
      });

      it('should optionally align images top left for unequal size', function () {
        a = imagediff.createImageData(3, 3),
        b = imagediff.createImageData(1, 1),
        b.data[1] = 21;
        c = imagediff.diff(a, b, {align: 'top'});

        d = imagediff.createImageData(3, 3);
        d.data[1] = 21;
        // set alpha
        Array.prototype.forEach.call(d.data, function (value, i) {
          if (i % 4 === 3) {
            d.data[i] = 255;
          }
        });

        expect(c).toImageDiffEqual(d);
      });

      it('should optionally color differences', function () {
        a = imagediff.createImageData(1, 1),
        b = imagediff.createImageData(1, 1);
        // Fills a grey pixel and expects c to be tinted in light pink
        Array.prototype.forEach.call(b.data, function (value, i) {
          b.data[i] = 125;
        });
        c = imagediff.diff(a, b, {diffColor: [255,0,44], lightboost: 191});

        d = imagediff.createImageData(1, 1);
        d.data[0] = 255;
        d.data[1] = 191;
        d.data[2] = 235;
        d.data[3] = 255;

        expect(c).toImageDiffEqual(d);
      });

      it('should optionally show common pixels', function () {
        a = imagediff.createImageData(1, 1);
        // Fills white pixels
        Array.prototype.forEach.call(a.data, function (value, i) {
          a.data[i] = 255;
        });
        b = a;
        c = imagediff.diff(a, b, {stack: true});

        expect(c).toImageDiffEqual(a);
      });
    });
  });

  describe("Jasmine Matchers", function() {

    describe('toBeImageData', function () {

      var toBeImageData = imagediff.jasmine.toBeImageData();

      it('is image data', function () {
        var result = toBeImageData.compare(imagediff.createImageData(1, 1));
        expect(result.pass).toBeTruthy();
        expect(result.message).not.toContain('not');
      })

      it('is not image data', function () {
        var result = toBeImageData.compare({});
        expect(result.pass).not.toBeTruthy();
        expect(result.message).toContain('not');
      })
    });

    describe('toImageDiffEqual', function () {

      var
        toImageDiffEqual = imagediff.jasmine.toImageDiffEqual(),
        imageA = newImage(),
        imageB = newImage(),
        imageC = newImage();

      imageA.src = 'spec/images/xmark.png';
      imageB.src = 'spec/images/xmark.png';
      imageC.src = 'spec/images/checkmark.png';

      beforeAll(function (done) {
        setTimeout(function () {
          if (!imageA.complete || !imageB.complete || !imageC.complete) {
            throw new Error('Images did not load.');
          }
          done();
        }, 100);
      });

      describe('with images', function () {
        generateTests({a: imageA, b: imageB, c: imageC});
      });

      describe('with CanvasRenderingContext2D', function () {
        var subject = {};
        function beforeAll () {

          subject.a = imagediff.createCanvas(imageA.width, imageA.height).getContext('2d');
          subject.b = imagediff.createCanvas(imageB.width, imageB.height).getContext('2d');
          subject.c = imagediff.createCanvas(imageC.width, imageC.height).getContext('2d');

          subject.a.drawImage(imageA, 0, 0);
          subject.b.drawImage(imageB, 0, 0);
          subject.c.drawImage(imageC, 0, 0);
        }

        generateTests(subject, beforeAll);
      });

      function generateTests(subject, beforeAllCallback) {

        var a, b, c;
        beforeAll(function () {
          if (beforeAllCallback) beforeAllCallback();
          a = subject.a;
          b = subject.b;
          c = subject.c;
        });

        it('is imagediff equal', function () {
          var result = toImageDiffEqual.compare(a, b);
          expect(result.message).toContain('Expected not to be equal');
          expect(result.pass).toBeTruthy();
        });

        it('is not imagediff equal', function () {
          var result = toImageDiffEqual.compare(a, c);
          // Plain text: reporters show messages as text, not HTML.
          expect(result.message).toBe('Expected to be equal.');
          expect(result.pass).not.toBeTruthy();
        });

        it('throws when not image', function () {
          expect(function () {
            toImageDiffEqual.compare(a, {});
          }).toThrow();
        });

        it('fails when negated and imagediff equal', function () {
          expect(toImageDiffEqual.negativeCompare(a, b))
            .toEqual({ pass: false, message: 'Expected not to be equal.' });
        });

        it('passes when negated and not imagediff equal', function () {
          expect(toImageDiffEqual.negativeCompare(a, c))
            .toEqual({ pass: true, message: 'Expected to be equal.' });
        });
      }
    });

    describe('failure record', function () {

      var a, b, c, wasRecording;

      // Called with Jasmine's matcher utilities, as through expect.
      function fromJasmine () {
        return imagediff.jasmine.toImageDiffEqual({});
      }

      beforeEach(function () {
        a = imagediff.createImageData(1, 1);
        b = imagediff.createImageData(1, 1);
        c = imagediff.createImageData(1, 1);
        c.data[0] = 255;
        c.data[3] = 255;
        // imagediff-jasmine's reporter may be recording in this run.
        wasRecording = imagediff.recordFailures(true);
        imagediff.takeFailures();
      });

      afterEach(function () {
        imagediff.recordFailures(wasRecording);
      });

      it('records failed expectations', function () {
        fromJasmine().compare(a, c, 3);
        fromJasmine().negativeCompare(a, b);
        var failures = imagediff.takeFailures();
        expect(failures.length).toBe(2);
        expect(failures[0].actual).toImageDiffEqual(a);
        expect(failures[0].expected).toImageDiffEqual(c);
        expect(failures[0].tolerance).toBe(3);
        expect(failures[1].actual).toImageDiffEqual(a);
        expect(failures[1].expected).toImageDiffEqual(b);
      });

      it('records copies of the images', function () {
        fromJasmine().compare(a, c);
        c.data[1] = 255;
        expect(imagediff.takeFailures()[0].expected.data[1]).toBe(0);
      });

      it('takes each failure once', function () {
        fromJasmine().compare(a, c);
        expect(imagediff.takeFailures().length).toBe(1);
        expect(imagediff.takeFailures()).toEqual([]);
      });

      it('records nothing for passing expectations', function () {
        fromJasmine().compare(a, b);
        fromJasmine().negativeCompare(a, c);
        expect(imagediff.takeFailures()).toEqual([]);
      });

      it('records nothing for direct calls', function () {
        imagediff.jasmine.toImageDiffEqual().compare(a, c);
        expect(imagediff.takeFailures()).toEqual([]);
      });

      it('records nothing, and drops what it has, when stopped', function () {
        fromJasmine().compare(a, c);
        expect(imagediff.recordFailures(false)).toBe(true);
        expect(imagediff.takeFailures()).toEqual([]);
        fromJasmine().compare(a, c);
        expect(imagediff.takeFailures()).toEqual([]);
      });
    });
  });

  // Image Output (Node only; skipped in the browser)
  (isNode ? describe : xdescribe)('Image Output', function () {

    var
    output = 'spec/images/spec_output.png';

    afterEach(function () {
      require('fs').unlinkSync(output);
    });

    it('saves an image as a PNG', function (done) {

      var
        image = newImage(),
        canvas = imagediff.createCanvas(10, 10),
        context = canvas.getContext('2d'),
        a, b, c;

      context.moveTo(0, 0);
      context.lineTo(10, 10);
      context.strokeStyle = 'rgba(150, 150, 150, .5)';
      context.stroke();
      a = context.getImageData(0, 0, 10, 10);

      imagediff.imageDataToPNG(a, output, function () {
        loadImage(image, output, function () {
          b = imagediff.toImageData(image);
          c = context.getImageData(0, 0, 5, 10);
          expect(b).toBeImageData();
          expect(a).toImageDiffEqual(b, 10);
          expect(a).not.toImageDiffEqual(c, 10);
          done();
        });
      });
    });
  });


  // Compatibility Testing
  describe('Compatibility', function () {

    var
      fn = Function,
      global = (fn('return this;')()), // Get the global object
      that = imagediff,
      reference;

    afterEach(function () {
      global.imagediff = that;
    });

    it('should remove imagediff from global space', function () {
      imagediff.noConflict();
      if (!isNode) {
        expect(imagediff === that).toEqual(false);
        expect(global.imagediff === that).toEqual(false);
      }
    });

    it('should return imagediff', function () {
      reference = imagediff.noConflict();
      expect(reference === that).toEqual(true);
    });

  });
});
