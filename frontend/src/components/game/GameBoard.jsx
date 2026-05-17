import { Tile } from './Tile.jsx';
import { BOARD_SIZE } from '../../utils/constants';

/**
 * GameBoard — renders 4x4 grid.
 *
 *  Props:
 *    selectedTiles: number[] — clicked indices
 *    bombTiles:     number[] | null — only present after round end
 *    bustTile:      number | null — the tile that ended the round
 *    onTileClick:   (i) => void
 *    disabled:      boolean — round ended or loading
 */
export function GameBoard({ selectedTiles = [], bombTiles, bustTile, onTileClick, disabled }) {
  const picked = new Set(selectedTiles);
  const bombs  = new Set(bombTiles || []);

  return (
    <div className="grid grid-cols-4 gap-2 sm:gap-3 max-w-[480px] mx-auto">
      {Array.from({ length: BOARD_SIZE }, (_, i) => {
        let state = 'hidden';
        if (picked.has(i)) state = bombs.has(i) || i === bustTile ? 'bomb' : 'gem';
        // After round end, reveal remaining bombs subtly
        const revealedAsBomb = !!bombTiles && !picked.has(i) && bombs.has(i);
        return (
          <Tile
            key={i}
            index={i}
            state={state}
            onClick={onTileClick}
            disabled={disabled}
            picked={picked.has(i)}
            revealedAsBomb={revealedAsBomb}
          />
        );
      })}
    </div>
  );
}
