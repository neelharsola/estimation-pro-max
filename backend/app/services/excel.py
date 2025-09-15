from __future__ import annotations

import asyncio
import logging
import tempfile
from pathlib import Path
from typing import Optional

from app.core.config import get_settings
from app.models.estimate import Estimate

logger = logging.getLogger(__name__)


class ExcelService:
    """Service for Excel file generation and management."""
    
    @staticmethod
    async def generate_excel(estimate: Estimate) -> str:
        """Generate Excel file from estimate data."""
        settings = get_settings()
        
        # Create temp directory for Excel generation
        with tempfile.TemporaryDirectory() as temp_dir:
            temp_path = Path(temp_dir)
            
            # Prepare file paths
            json_path = temp_path / f"{estimate.id}.json"
            template_path = Path("backend/data scripts/sample.xlsx")
            output_path = temp_path / f"{estimate.project.name}_FILLED_{estimate.id}.xlsx"
            
            # Write estimate data as JSON
            json_path.write_text(
                estimate.model_dump_json(indent=2),
                encoding="utf-8"
            )
            
            # Ensure template exists
            if not template_path.exists():
                raise FileNotFoundError(f"Excel template not found: {template_path}")
            
            # Run populate_estimates.py script
            script_path = Path("backend/data scripts/populate_estimates.py")
            cmd = [
                "python",
                str(script_path),
                "--json", str(json_path),
                "--inbook", str(template_path),
                "--outbook", str(output_path)
            ]
            
            try:
                process = await asyncio.create_subprocess_exec(
                    *cmd,
                    stdout=asyncio.subprocess.PIPE,
                    stderr=asyncio.subprocess.PIPE
                )
                stdout, stderr = await process.communicate()
                
                if process.returncode != 0:
                    error_msg = stderr.decode() if stderr else "Unknown error"
                    logger.error(f"Excel generation failed: {error_msg}")
                    raise RuntimeError(f"Excel generation failed: {error_msg}")
                
                # Move generated file to permanent location
                final_path = Path(settings.UPLOAD_DIR) / f"{estimate.id}.xlsx"
                final_path.parent.mkdir(parents=True, exist_ok=True)
                
                import shutil
                shutil.copy2(output_path, final_path)
                
                logger.info(f"Generated Excel file for estimate {estimate.id}")
                return str(final_path)
                
            except Exception as e:
                logger.error(f"Failed to generate Excel: {e}")
                raise
    
    @staticmethod
    async def get_or_generate_excel(estimate: Estimate) -> str:
        """Get existing Excel file or generate new one."""
        settings = get_settings()
        excel_path = Path(settings.UPLOAD_DIR) / f"{estimate.id}.xlsx"
        
        if excel_path.exists():
            return str(excel_path)
        
        return await ExcelService.generate_excel(estimate)
