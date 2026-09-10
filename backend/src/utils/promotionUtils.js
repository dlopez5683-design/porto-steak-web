const roundMoney =
    value => {

        return Math.round(
            (
                Number(value) +
                Number.EPSILON
            ) * 100
        ) / 100;
    };


const generatePromotionCode =
    () => {

        const now =
            new Date();


        const pad =
            number =>
                String(number)
                    .padStart(2, '0');


        const date =
            `${now.getFullYear()}` +
            `${pad(now.getMonth() + 1)}` +
            `${pad(now.getDate())}`;


        const time =
            `${pad(now.getHours())}` +
            `${pad(now.getMinutes())}` +
            `${pad(now.getSeconds())}`;


        const random =
            Math.floor(
                100 +
                Math.random() * 900
            );


        return (
            `PROM-${date}-${time}-${random}`
        );
    };


const getPromotionStatus =
    promotion => {

        if (!promotion.active) {
            return 'DISABLED';
        }


        const now =
            new Date();


        if (
            now <
            new Date(promotion.startDate)
        ) {
            return 'SCHEDULED';
        }


        if (
            now >
            new Date(promotion.endDate)
        ) {
            return 'EXPIRED';
        }


        return 'ACTIVE';
    };


module.exports = {
    roundMoney,
    generatePromotionCode,
    getPromotionStatus
};