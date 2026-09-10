const BUSINESS_TIME_ZONE =
    'America/Guayaquil';

const BUSINESS_UTC_OFFSET =
    '-05:00';


const roundMoney =
    value => {

        return Math.round(
            (
                Number(value || 0) +
                Number.EPSILON
            ) * 100
        ) / 100;
    };


const roundQuantity =
    value => {

        return Math.round(
            (
                Number(value || 0) +
                Number.EPSILON
            ) * 1000
        ) / 1000;
    };


const getBusinessDateParts =
    (date = new Date()) => {

        const formatter =
            new Intl.DateTimeFormat(
                'en-US',
                {
                    timeZone:
                        BUSINESS_TIME_ZONE,

                    year: 'numeric',
                    month: '2-digit',
                    day: '2-digit'
                }
            );


        const parts =
            formatter.formatToParts(
                date
            );


        const values = {};


        parts.forEach(
            part => {

                if (
                    part.type !==
                    'literal'
                ) {

                    values[part.type] =
                        part.value;
                }
            }
        );


        return {
            year:
                values.year,

            month:
                values.month,

            day:
                values.day
        };
    };


const getBusinessDateString =
    (date = new Date()) => {

        const {
            year,
            month,
            day
        } = getBusinessDateParts(date);


        return (
            `${year}-${month}-${day}`
        );
    };


const createDayRange =
    dateString => {

        return {

            start:
                new Date(
                    `${dateString}T00:00:00.000${BUSINESS_UTC_OFFSET}`
                ),

            end:
                new Date(
                    `${dateString}T23:59:59.999${BUSINESS_UTC_OFFSET}`
                )
        };
    };


const getTodayRange =
    () => {

        const today =
            getBusinessDateString();


        return createDayRange(
            today
        );
    };


const getMonthRange =
    () => {

        const {
            year,
            month
        } = getBusinessDateParts();


        const today =
            getBusinessDateString();


        return {

            start:
                new Date(
                    `${year}-${month}-01T00:00:00.000${BUSINESS_UTC_OFFSET}`
                ),

            end:
                new Date(
                    `${today}T23:59:59.999${BUSINESS_UTC_OFFSET}`
                )
        };
    };


const getLastNDays =
    (days = 7) => {

        const labels = [];

        const now =
            new Date();


        for (
            let index = days - 1;
            index >= 0;
            index--
        ) {

            const date =
                new Date(
                    now.getTime() -
                    (
                        index *
                        24 *
                        60 *
                        60 *
                        1000
                    )
                );


            labels.push(
                getBusinessDateString(
                    date
                )
            );
        }


        const first =
            labels[0];

        const last =
            labels[
                labels.length - 1
            ];


        return {

            labels,

            start:
                new Date(
                    `${first}T00:00:00.000${BUSINESS_UTC_OFFSET}`
                ),

            end:
                new Date(
                    `${last}T23:59:59.999${BUSINESS_UTC_OFFSET}`
                )
        };
    };


module.exports = {

    BUSINESS_TIME_ZONE,

    roundMoney,

    roundQuantity,

    getTodayRange,

    getMonthRange,

    getLastNDays
};