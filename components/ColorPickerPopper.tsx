'use client';
import type { PopoverProps } from '@radix-ui/react-popover';
import Colorful from '@uiw/react-color-colorful';
import { ChevronDownIcon } from 'lucide-react';
import {useEffect, useState} from 'react';
import { Button } from './ui/button';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';

const ColorPickerPopper = ({hexColor : defaultHexColor = "#ffffff", onColorChange}: PopoverProps & {hexColor?: string, onColorChange?: (e : string) => void}) => {
  const [hexColor, setHexColor] = useState<string>(defaultHexColor);

  return (
    <>
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" id="date" className=" flex font-normal">
            <ChevronDownIcon />
            <div
              className=" flex-1 rounded h-full w-full
              "
              style={{ backgroundColor: hexColor }}></div>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto overflow-hidden p-0" align="start">
          <>
            <Colorful
              color={hexColor}
              onChange={(color) => {
                setHexColor(color.hex);
                onColorChange?.(color.hex)
              }}
            />
          </>
        </PopoverContent>
      </Popover>
    </>
  );
};

export default ColorPickerPopper;
