<?php

namespace App\Enums;

enum ServiceType: string
{
    case Flight = 'flight';
    case Hotel = 'hotel';
    case Car = 'car';
    case Bus = 'bus';
}
