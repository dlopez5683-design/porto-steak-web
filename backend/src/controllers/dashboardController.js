const {
    getDashboardSummary
} = require(
    '../services/dashboardService'
);


const getSummary =
    async (req, res) => {

        try {

            const dashboard =
                await getDashboardSummary();


            return res.status(200).json({

                success: true,

                dashboard
            });


        } catch (error) {

            console.error(
                'Error generando dashboard:',
                error
            );


            return res.status(500).json({

                success: false,

                message:
                    'Error generando el dashboard'
            });
        }
    };


module.exports = {
    getSummary
};