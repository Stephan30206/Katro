import { motion } from 'framer-motion';

const Seed = ({ index, total }) => {
    const angle = (index / Math.max(total, 1)) * Math.PI * 2;
    const radius = total <= 4 ? 25 : total <= 8 ? 30 : 35;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    const hue = (index * 30) % 360;
    const color = `hsl(${hue}, 70%, 60%)`;

    return (
        <motion.div
            animate={{
                x: total > 1 ? x : 0,
                y: total > 1 ? y : 0,
            }}
            transition={{ type: 'spring', stiffness: 200, damping: 15 }}
            className="absolute"
            style={{
                width: '18px',
                height: '18px',
                borderRadius: '50%',
                background: color,
                boxShadow: `0 2px 4px rgba(0,0,0,0.3), inset 0 1px 2px rgba(255,255,255,0.4), 0 0 6px ${color}80`
            }}
        >
            <div className="absolute top-1 left-1 w-1 h-1 rounded-full bg-white/70" />
        </motion.div>
    );
};

export default Seed;