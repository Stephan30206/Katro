import { motion } from 'framer-motion';
import Seed from './Seed';

const Hole = ({ seeds, index, onClick, isClickable, isHighlighted, isAnimating, zone }) => {
    const colors = {
        human: { border: '#f72585', glow: 'rgba(247, 37, 133, 0.6)' },
        computer: { border: '#4cc9f0', glow: 'rgba(76, 201, 240, 0.6)' }
    };

    const { border, glow } = colors[zone];

    return (
        <motion.button
            onClick={onClick}
            disabled={!isClickable}
            whileHover={isClickable ? { scale: 1.05 } : {}}
            whileTap={isClickable ? { scale: 0.95 } : {}}
            animate={isAnimating ? {
                scale: [1, 1.15, 1],
                boxShadow: [`0 0 20px ${glow}`, `0 0 40px ${glow}`, `0 0 20px ${glow}`]
            } : {}}
            className={`hole ${isClickable ? 'clickable' : ''} ${isHighlighted ? 'highlighted' : ''}`}
            style={{
                borderColor: border,
                boxShadow: isAnimating
                    ? `0 0 30px ${glow}, inset 0 4px 8px rgba(0,0,0,0.6)`
                    : `inset 0 4px 8px rgba(0,0,0,0.6), 0 4px 8px rgba(0,0,0,0.3)`
            }}
        >
            <div className="seeds-container">
                {Array.from({ length: seeds }).map((_, i) => (
                    <Seed key={i} index={i} total={seeds} />
                ))}
            </div>

            {seeds > 0 && (
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="seed-counter"
                    style={{ borderColor: border }}
                >
                    {seeds}
                </motion.div>
            )}

            <div className="hole-index">{index}</div>
        </motion.button>
    );
};

export default Hole;