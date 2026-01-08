import { NextResponse } from 'next/server';

export async function GET() {

    try{

        const response = await fetch('https://api.smartsheet.com/2.0/sheets/7731055129743236', {
            headers: {
                'Authorization': 'Bearer Vcc3Y2aQ0FSM3cH32UfdH6unCQkgNwQHzObWY',
                'Accept': 'application/json',
            },
            next: { revalidate: 30 } // Cache for 30 seconds
        });
        
        if(!response.ok){
            throw new Error(`HTTP error! status: ${response.status}`)
        } 

        const sheetData = await response.json();
        return NextResponse.json(sheetData);
        
    }catch(error){
        console.error('Smartsheet Transit Deliveries API Error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch data from Smartsheet Transit Deliveries' },
            { status: 500 }
        );
    }
}