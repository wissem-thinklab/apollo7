import Bet from '../../models/Bet.js';
import jwt from 'jsonwebtoken';

export const getUserBets = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ success: false, message: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.userId;
    
    // Get the last 50 bets for the user, most recent first
    const bets = await Bet.find({ userId })
      .sort({ createdAt: -1 })
      .limit(50)
      .populate('roundMongoId', 'crashedAt multiplier')
      .lean();

    // Format the bets for the frontend
    const formattedBets = bets.map(bet => ({
      id: bet._id,
      amount: bet.amount,
      multiplier: bet.cashoutMultiplier || (bet.roundMongoId?.crashedAt ? bet.roundMongoId.multiplier : 0),
      win: bet.win,
      cashedOut: bet.cashedOut,
      createdAt: bet.createdAt,
      roundId: bet.roundId,
      status: bet.cashedOut ? 'won' : (bet.roundMongoId?.crashedAt ? 'lost' : 'pending')
    }));

    res.json({ success: true, bets: formattedBets });
  } catch (error) {
    console.error('Error fetching user bets:', error);
    res.status(500).json({ success: false, message: 'Error fetching bet history' });
  }
};
