import React, { useEffect, useState } from 'react';
import { Box, Fab, useScrollTrigger, Zoom } from '@mui/material';
import { KeyboardArrowUp } from '@mui/icons-material';

interface ScrollToTopProps {
  window?: () => Window;
}

export const ScrollToTop: React.FC<ScrollToTopProps> = ({ window }) => {
  const trigger = useScrollTrigger({
    target: window ? window() : undefined,
    disableHysteresis: true,
    threshold: 300,
  });

  const handleClick = () => {
    const targetWindow = window ? window() : globalThis.window;
    if (targetWindow) {
      targetWindow.scrollTo({
        top: 0,
        behavior: 'smooth',
      });
    }
  };

  return (
    <Zoom in={trigger}>
      <Fab
        onClick={handleClick}
        className="scroll-to-top visible"
        size="medium"
        sx={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          bgcolor: 'primary.main',
          color: 'white',
          boxShadow: '0 4px 12px rgba(76, 175, 80, 0.3)',
          '&:hover': {
            bgcolor: 'primary.dark',
            transform: 'translateY(-2px)',
            boxShadow: '0 6px 16px rgba(76, 175, 80, 0.4)',
          },
          transition: 'all 0.3s ease',
          zIndex: 1000,
        }}
      >
        <KeyboardArrowUp />
      </Fab>
    </Zoom>
  );
};

interface ScrollIndicatorProps {
  target?: Element | Window;
}

export const ScrollIndicator: React.FC<ScrollIndicatorProps> = ({ target }) => {
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTarget = target || window;
      let scrollTop: number;
      let scrollHeight: number;
      let clientHeight: number;

      if (scrollTarget === window) {
        scrollTop = window.pageYOffset;
        scrollHeight = document.documentElement.scrollHeight;
        clientHeight = window.innerHeight;
      } else {
        const element = scrollTarget as Element;
        scrollTop = element.scrollTop;
        scrollHeight = element.scrollHeight;
        clientHeight = element.clientHeight;
      }

      const progress = (scrollTop / (scrollHeight - clientHeight)) * 100;
      setScrollProgress(Math.min(progress, 100));
    };

    const scrollTarget = target || window;
    scrollTarget.addEventListener('scroll', handleScroll);
    handleScroll(); // Initial calculation

    return () => scrollTarget.removeEventListener('scroll', handleScroll);
  }, [target]);

  return (
    <Box
      sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: '3px',
        backgroundColor: 'rgba(0,0,0,0.1)',
        zIndex: 1301,
      }}
    >
      <Box
        sx={{
          height: '100%',
          backgroundColor: 'primary.main',
          width: `${scrollProgress}%`,
          transition: 'width 0.1s ease',
        }}
      />
    </Box>
  );
};

interface VirtualScrollProps {
  items: any[];
  itemHeight: number;
  containerHeight: number;
  renderItem: (item: any, index: number) => React.ReactNode;
}

export const VirtualScroll: React.FC<VirtualScrollProps> = ({
  items,
  itemHeight,
  containerHeight,
  renderItem,
}) => {
  const [scrollTop, setScrollTop] = useState(0);

  const startIndex = Math.floor(scrollTop / itemHeight);
  const endIndex = Math.min(
    startIndex + Math.ceil(containerHeight / itemHeight) + 1,
    items.length
  );

  const visibleItems = items.slice(startIndex, endIndex);

  const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(event.currentTarget.scrollTop);
  };

  return (
    <Box
      className="virtual-scroll-container"
      sx={{
        height: containerHeight,
        overflow: 'auto',
        position: 'relative',
      }}
      onScroll={handleScroll}
    >
      <Box
        sx={{
          height: items.length * itemHeight,
          position: 'relative',
        }}
      >
        {visibleItems.map((item, index) => (
          <Box
            key={startIndex + index}
            className="virtual-scroll-item"
            sx={{
              position: 'absolute',
              top: (startIndex + index) * itemHeight,
              height: itemHeight,
              width: '100%',
            }}
          >
            {renderItem(item, startIndex + index)}
          </Box>
        ))}
      </Box>
    </Box>
  );
};

// Custom hook for smooth scrolling
export const useSmoothScroll = () => {
  const scrollToElement = (elementId: string, offset: number = 0) => {
    const element = document.getElementById(elementId);
    if (element) {
      const top = element.offsetTop - offset;
      window.scrollTo({
        top,
        behavior: 'smooth',
      });
    }
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const scrollToBottom = () => {
    window.scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: 'smooth',
    });
  };

  return { scrollToElement, scrollToTop, scrollToBottom };
};

// Enhanced scrollable container component
interface ScrollableContainerProps {
  children: React.ReactNode;
  maxHeight?: string | number;
  autoHide?: boolean;
  showIndicator?: boolean;
  className?: string;
}

export const ScrollableContainer: React.FC<ScrollableContainerProps> = ({
  children,
  maxHeight = '80vh',
  autoHide = false,
  showIndicator = false,
  className = '',
}) => {
  return (
    <Box
      className={`scrollable-container momentum-scroll ${autoHide ? 'auto-hide-scrollbar' : ''} ${className}`}
      sx={{
        maxHeight,
        overflow: 'auto',
        position: 'relative',
      }}
    >
      {showIndicator && <ScrollIndicator />}
      {children}
    </Box>
  );
};