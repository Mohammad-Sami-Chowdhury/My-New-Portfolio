"use client";
import { useSwiper } from 'swiper/react';
import { Button } from '@/components/ui/button';
import {PiCaretLeftBold, PiCaretRightBold} from 'react-icons/pi';

  
const WorkSliderBtns = ({containerStyles, btnStyles, iconStyles}) => {
    const swiper = useSwiper();
    return (
    <div className={containerStyles}>
        <Button className={btnStyles} onClick={() => swiper.slidePrev()}>
            <PiCaretLeftBold className={iconStyles}/>
        </Button>
        <Button className={btnStyles} onClick={() => swiper.slideNext()}>
            <PiCaretRightBold className={iconStyles}/>
        </Button>
    </div>
  );
};

export default WorkSliderBtns;