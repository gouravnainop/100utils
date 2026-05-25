import React from 'react';
import Button from '../button/Button';

interface A4PageCanvasProps {
  className?: string;
  imageSrc?: string;
  numberOfRows?: number;
  numberOfCols?: number;
  hasPrintAccess?: boolean
  borderWidth?: number;
  imageLabel?: string;
  hadnleOnPrint?: (base64data: string) => void;
  loading?: boolean;
}

const A4PageCanvas: React.FC<A4PageCanvasProps> = ({
  className = '',
  imageSrc,
  numberOfRows = 2,
  numberOfCols = 6,
  hasPrintAccess = false,
  borderWidth,
  imageLabel = '',
  hadnleOnPrint,
  loading = false,
}) => {

  const handlePrint = () => {
    if (hadnleOnPrint && imageSrc) {
      const canvas = document.createElement('canvas');
      // Use 300 DPI for high-quality printing (300 / 25.4 = 11.81 pixels per mm)
      const dpmm = 11.811;
      canvas.width = 210 * dpmm;
      canvas.height = 297 * dpmm;
      const ctx = canvas.getContext('2d', { alpha: false });

      if (ctx) {
        // Higher quality image smoothing
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
          const padding = 6 * dpmm;
          const gap = 2 * dpmm; // Match gap-2 (roughly 2mm)
          const availableWidth = canvas.width - (padding * 2);
          const cellWidth = (availableWidth - (gap * (numberOfCols - 1))) / numberOfCols;
          const cellHeight = cellWidth * (2.5 / 2);

          for (let row = 0; row < numberOfRows; row++) {
            for (let col = 0; col < numberOfCols; col++) {
              const x = padding + col * (cellWidth + gap);
              const y = padding + row * (cellHeight + gap);

              // Draw image with high quality
              ctx.drawImage(img, x, y, cellWidth, cellHeight);

              // Draw border
              const effectiveBorder = (borderWidth ?? 1) * (dpmm / 3.78); // Scale border to DPI
              if (effectiveBorder > 0) {
                ctx.strokeStyle = 'black';
                ctx.lineWidth = effectiveBorder;
                ctx.strokeRect(x, y, cellWidth, cellHeight);
              }

              // Draw label
              if (imageLabel) {
                const labelHeight = cellHeight * 0.15;
                ctx.fillStyle = 'black';
                ctx.fillRect(x, y + cellHeight - labelHeight, cellWidth, labelHeight);
                ctx.fillStyle = 'white';
                // Adjust font size for 300 DPI
                ctx.font = `bold ${Math.max(24, labelHeight * 0.6)}px Arial`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(imageLabel, x + cellWidth / 2, y + cellHeight - (labelHeight / 2));
              }
            }
          }
          // Use maximum quality for the final PNG
          const base64data = canvas.toDataURL('image/png', 1.0);
          hadnleOnPrint(base64data);
        };
        img.src = imageSrc;
      }
    } else {
      window.print();
    }
  }

  return (
    <div className="flex flex-col items-center gap-6 bg-white p-8 rounded-xl shadow-sm border border-gray-100">
      {/* Simulation for screen */}
      <div
        id="a4-page-content"
        className={`
          bg-white shadow-[0_3px_10px_rgb(0,0,0,0.2)] overflow-hidden
          w-[210mm] h-[297mm] 
          print:w-[210mm] print:h-[297mm] 
          p-[6mm]
          print:shadow-none print:m-0
          ${className}
        `}
      >
        {
          imageSrc && numberOfCols && numberOfRows ? (
            <div
              className="w-full grid gap-2 justify-items-center"
              style={{ gridTemplateColumns: `repeat(${numberOfCols}, 1fr)` }}
            >
              {Array.from({ length: numberOfRows * numberOfCols }).map((_, index) => (
                <div key={index} className="w-full aspect-2/2.5 flex items-center justify-center relative">
                  <img src={imageSrc} alt={`Passport Photo ${index + 1}`} className={`w-full h-full object-cover border border-black`} style={{
                    borderWidth
                  }} />
                  {imageLabel && <div className='absolute h-5 bg-black w-full bottom-0 text-white text-center'>{imageLabel}</div>}
                </div>
              ))}
            </div>
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400">
              A4 Page Canvas
            </div>
          )
        }
      </div>
      {
        hasPrintAccess &&
        <Button
          handleOnClick={handlePrint}
          variant='primary'
          className="print:hidden w-full max-w-sm"
          isLoading={loading}
        >
          Print Page
        </Button>
      }
    </div>
  );
};

export default A4PageCanvas;

