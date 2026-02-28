const pool = require('../database/db');

exports.getUsersForSidebar = async (req,res) => {
    try{
        const getCurrentUserId = req.user.userId;
        const filteredUsers = await pool.query(`
            SELECT id, email FROM users WHERE id != $1
            `, [getCurrentUserId])

            console.log('log all users except inputed user',filteredUsers.rows)
        return res 
            .status(200)
            .json({success:true, message:'all users displayed'})
    }
    catch(error){
        return res
            .status(500)
            .json({success:true, message:`may mali sa getUserForSidebar:${error}`})
    }
}

exports.getMessages = async (req, res) => {
    try {
        const { id: userToChatId } = req.params; // get yung id ng reciever, sa dynamic params then pass sa new variable receiver_id
                                                 // why need neto? para walang confusion kung anong id pumapasok
        const myId = req.user.userId; //kunin id ng user sa token na ginawa sa tulong ng identifier middleware

        const newMessages = await pool.query(`
            SELECT * FROM messages
            WHERE (sender_id = $1 AND receiver_id = $2)
               OR (sender_id = $2 AND receiver_id = $1)
            ORDER BY created_at
        `, [myId, userToChatId]);  // $1 = myId, $2 = userToChatId

        return res.status(200).json({
            success: true,
            data: newMessages.rows
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: `getMessages: ${error.message}`
        });
    }
}


exports.sendMessage = async (req, res) => {
    try {
        const { text, image } = req.body; //get yung image sa frontend or yung text na sinend ng user
        const { id: receiver_id } = req.params; // get yung id ng reciever, sa dynamic params then pass sa new variable receiver_id
        const senderId = req.user.userId; // kunin id ng user sa token na ginawa sa tulong ng identifier middleware

        let imageUrl = null;

        if (image) {
            const upload = await cloudinary.uploader.upload(image); //LOCAL IMAGE → CLOUDINARY → ONLINE IMAGE → MAKIKITA NG RECEIVER 
                                                                    // siyia reason kaya why available online image na nasa local computer mo lang dati

            imageUrl = upload.secure_url; //kunin ang url ng image sa uploaded version ng pic to save soon sa psql database natin 
        }                                 //then lagay sa variable imageUrl

        const newMessage = await pool.query(
            `
            INSERT INTO messages (sender_id, receiver_id, text, image_url)
            VALUES ($1, $2, $3, $4)                      
            RETURNING *;
            `,
            [senderId, receiver_id, text || null, imageUrl] // save na sa psql
        );

        return res.status(201).json({
            success: true,
            message: newMessage.rows[0]
        }); //success message sent

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: `May mali sa sendMessage: ${error.message}` // run catch pag may erro sa try
        });
    }
};